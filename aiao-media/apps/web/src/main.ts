import { prepareInstallation } from './app/installation';

prepareInstallation()
  .then(async ready => {
    if (!ready) return;
    const [{ bootstrapApplication }, { appConfig }, { LocalImageMvp }] = await Promise.all([
      import('@angular/platform-browser'),
      import('./app/app.config'),
      import('./app/local-image-mvp')
    ]);
    await bootstrapApplication(LocalImageMvp, appConfig);
  })
  .catch(err => console.error(err));
