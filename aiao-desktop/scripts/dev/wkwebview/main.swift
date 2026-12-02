import Cocoa
import UniformTypeIdentifiers
import WebKit

final class Probe: NSObject, WKURLSchemeHandler, WKScriptMessageHandler, WKNavigationDelegate, WKDownloadDelegate, WKUIDelegate {
    let directory: URL
    let desktopRoot: URL?
    let destination: URL?
    let selection: URL?
    private var chooserCalls = 0
    private var currentDownload: WKDownload?
    private var filename: String?

    init(_ url: URL, desktopRoot: URL?, destination: URL?, selection: URL?) {
        directory = url.deletingLastPathComponent()
        self.desktopRoot = desktopRoot?.standardizedFileURL.resolvingSymlinksInPath()
        self.destination = destination
        self.selection = selection
    }

    func asset(for url: URL) -> URL? {
        if let root = desktopRoot {
            let relative = String(url.path.dropFirst())
            let file = root.appendingPathComponent(relative.isEmpty ? "index.html" : relative)
                .standardizedFileURL.resolvingSymlinksInPath()
            return file.path.hasPrefix(root.path + "/") ? file : nil
        }
        guard ["/probe.html", "/sw.js", "/worker.js"].contains(url.path) else { return nil }
        return directory.appendingPathComponent(url.lastPathComponent)
    }

    func contentType(for file: URL) -> String {
        switch file.pathExtension {
        case "html": return "text/html; charset=utf-8"
        case "js", "mjs": return "text/javascript"
        case "css": return "text/css"
        case "wasm": return "application/wasm"
        case "webmanifest": return "application/manifest+json"
        default: return UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        }
    }

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard task.request.httpMethod == "GET", let url = task.request.url, url.host == "localhost",
              let file = asset(for: url), let data = try? Data(contentsOf: file) else {
            task.didFailWithError(URLError(.resourceUnavailable)); return
        }
        let headers = ["Content-Type": contentType(for: file), "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "require-corp"]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!)
        task.didReceive(data)
        task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
    func finish(_ report: Any) {
        guard let bytes = try? JSONSerialization.data(withJSONObject: report) else { exit(2) }
        FileHandle.standardOutput.write(bytes)
        exit(0)
    }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame else { exit(2) }
        if selection != nil, var report = message.body as? [String: Any] {
            report["chooserCalls"] = chooserCalls
            finish(report)
        }
        finish(message.body)
    }
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        guard frame.isMainFrame, let selection else { completionHandler(nil); return }
        chooserCalls += 1
        completionHandler([selection])
    }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let export = destination != nil && action.shouldPerformDownload && action.request.url?.scheme == "blob"
        decisionHandler(export ? .download : .allow)
    }
    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        currentDownload = download
        download.delegate = self
    }
    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        filename = suggestedFilename
        completionHandler(suggestedFilename.hasSuffix(".aiao-backup") ? destination : nil)
    }
    func downloadDidFinish(_ download: WKDownload) {
        finish(["completed": true, "filename": filename ?? ""])
    }
    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        finish(["completed": false, "error": error.localizedDescription])
    }
    func loadDesktop(_ view: WKWebView, at url: URL, rulesDirectory: URL) throws {
        var rules = [["trigger": ["url-filter": "^https?://"], "action": ["type": "block"]]]
        if url.scheme == "http", url.host == "127.0.0.1", let port = url.port {
            rules.append(["trigger": ["url-filter": "^http://127[.]0[.]0[.]1:\(port)/"], "action": ["type": "ignore-previous-rules"]])
        } else if url.scheme != "tauri" || url.host != "localhost" {
            throw URLError(.unsupportedURL)
        }
        try FileManager.default.createDirectory(at: rulesDirectory, withIntermediateDirectories: true)
        guard let store = WKContentRuleListStore(url: rulesDirectory) else { throw URLError(.cannotCreateFile) }
        let encoded = String(decoding: try JSONSerialization.data(withJSONObject: rules), as: UTF8.self)
        store.compileContentRuleList(forIdentifier: "desktop-probe", encodedContentRuleList: encoded) { list, error in
            guard let list else {
                FileHandle.standardError.write(Data((error?.localizedDescription ?? "Could not compile network rules").utf8))
                exit(3)
            }
            view.configuration.userContentController.add(list)
            view.load(URLRequest(url: url))
            let timer = Timer(timeInterval: 0.15, repeats: true) { _ in
                view.evaluateJavaScript("globalThis.__aiaoNativeDesktopProbe?.(); true") { _, error in
                    if let error { FileHandle.standardError.write(Data(error.localizedDescription.utf8)); exit(4) }
                }
            }
            RunLoop.main.add(timer, forMode: .common)
        }
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        FileHandle.standardError.write(Data(error.localizedDescription.utf8)); exit(1)
    }
}

let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
let config = WKWebViewConfiguration()
let id = UUID(uuidString: CommandLine.arguments[2])!
if CommandLine.arguments[1] == "cleanup" {
    WKWebsiteDataStore.remove(forIdentifier: id) { error in exit(error == nil ? 0 : 1) }
} else {
    let desktopRoot = CommandLine.arguments.dropFirst(5).first.map { URL(fileURLWithPath: $0, isDirectory: true) }
    let archive = CommandLine.arguments.dropFirst(6).first.map { URL(fileURLWithPath: $0) }
    let restoring = CommandLine.arguments.dropFirst(7).first == "restore"
    let handler = Probe(URL(fileURLWithPath: CommandLine.arguments[3]), desktopRoot: desktopRoot,
                        destination: restoring ? nil : archive, selection: restoring ? archive : nil)
    config.websiteDataStore = WKWebsiteDataStore(forIdentifier: id)
    config.setURLSchemeHandler(handler, forURLScheme: "tauri")
    config.userContentController.add(handler, name: "probe")
    let script = CommandLine.arguments.dropFirst(4).first
    if let script {
        let source = try String(contentsOfFile: script, encoding: .utf8)
        config.userContentController.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }
    let view = WKWebView(frame: NSRect(x: 0, y: 0, width: 800, height: 600), configuration: config)
    view.navigationDelegate = handler
    view.uiDelegate = handler
    let url = URL(string: CommandLine.arguments[1])!
    if script == nil {
        view.load(URLRequest(url: url))
    } else {
        let rules = URL(fileURLWithPath: CommandLine.arguments[0]).deletingLastPathComponent().appendingPathComponent("rules")
        try handler.loadDesktop(view, at: url, rulesDirectory: rules)
    }
    withExtendedLifetime((handler, view)) { app.run() }
}
app.run()
