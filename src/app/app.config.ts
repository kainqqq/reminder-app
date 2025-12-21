import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, RouteReuseStrategy } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

class CustomRouteReuseStrategy implements RouteReuseStrategy {
  shouldDetach(route: any): boolean { return false; }
  store(route: any, handle: any): void {}
  shouldAttach(route: any): boolean { return false; }
  retrieve(route: any): any { return null; }
  shouldReuseRoute(future: any, curr: any): boolean {
    // Не переиспользовать маршруты при изменении параметров
    return future.routeConfig === curr.routeConfig && 
           JSON.stringify(future.params) === JSON.stringify(curr.params);
  }
}



export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes), provideClientHydration(withEventReplay()),
    provideHttpClient(), {
      provide: RouteReuseStrategy,
      useClass: CustomRouteReuseStrategy
    }
  ]
};
