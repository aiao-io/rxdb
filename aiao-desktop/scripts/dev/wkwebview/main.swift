import Cocoa
import WebKit

final class Probe: NSObject, WKURLSchemeHandler, WKScriptMessageHandler, WKNavigationDelegate {
    let directory: URL
    init(_ url: URL) { directory = url.deletingLastPathComponent() }

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, url.host == "localhost", ["/probe.html", "/sw.js", "/worker.js"].contains(url.path),
              let data = try? Data(contentsOf: directory.appendingPathComponent(url.lastPathComponent)) else {
            task.didFailWithError(URLError(.resourceUnavailable)); return
        }
        let headers = ["Content-Type": url.pathExtension == "js" ? "text/javascript" : "text/html; charset=utf-8", "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "require-corp"]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!)
        task.didReceive(data)
        task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let bytes = try? JSONSerialization.data(withJSONObject: message.body) else { exit(2) }
        FileHandle.standardOutput.write(bytes)
        exit(0)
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
    let handler = Probe(URL(fileURLWithPath: CommandLine.arguments[3]))
    config.websiteDataStore = WKWebsiteDataStore(forIdentifier: id)
    config.setURLSchemeHandler(handler, forURLScheme: "tauri")
    config.userContentController.add(handler, name: "probe")
    let view = WKWebView(frame: NSRect(x: 0, y: 0, width: 800, height: 600), configuration: config)
    view.navigationDelegate = handler
    view.load(URLRequest(url: URL(string: CommandLine.arguments[1])!))
    withExtendedLifetime((handler, view)) { app.run() }
}
app.run()
