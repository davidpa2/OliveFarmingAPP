import { NgModule } from '@angular/core';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AuthService } from './services/auth/auth.service';
import { CoreProvider } from './services/core';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { ApiAuthInterceptor } from './services/auth/api-auth.interceptor';
import { RouteReuseStrategy } from '@angular/router';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
import { environment } from 'src/environments/environment';
import { BrowserModule } from '@angular/platform-browser';
import { ComponentsModule } from './components/components.module';
import { DatePipe } from '@angular/common';
import { AuthServiceGuard } from './services/auth/auth.service.guard';
import { ApiConfiguration } from './services/api/api-configuration';

@NgModule({ declarations: [AppComponent],
    bootstrap: [AppComponent], 
    imports: [
        BrowserModule,
        IonicModule.forRoot(),
        AppRoutingModule,
        ComponentsModule
    ], 
    providers: [
        AuthService,
        CoreProvider,
        AuthServiceGuard,
        DatePipe,
        { provide: ApiConfiguration, useValue: { rootUrl: environment.endpoint } },
        { provide: HTTP_INTERCEPTORS, useClass: ApiAuthInterceptor, multi: true },
        { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
        provideHttpClient(withInterceptorsFromDi())
    ]
})
export class AppModule { }
