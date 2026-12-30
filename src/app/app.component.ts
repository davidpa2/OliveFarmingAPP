import { Component } from '@angular/core';
import { ApiConfiguration } from './services/api/api-configuration';
import { environment } from 'src/environments/environment';
import { addIcons } from 'ionicons';
import { CoreProvider } from './services/core';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false
})
export class AppComponent {

  appPages = [
    { title: 'Puesto de mandos', url: '/private/dashboard', icon: 'home-outline' },
    { title: 'Lluvias', url: '/private/rain', icon: 'rainy-outline' },
    { title: 'Cuaderno de campo', url: '/private/treatment', icon: 'leaf-outline' },
    { title: 'Vales de aceituna', url: '/private/olive-tickets', icon: 'olive-outline' },
    { title: 'Balance de Campaña', url: '/private/balance', icon: 'wallet-outline' }
  ];

  constructor(private apiConfig: ApiConfiguration, public core: CoreProvider) {
    this.apiConfig.rootUrl = environment.endpoint;

    addIcons({
      'olive-outline': 'assets/icons/olive-outline.svg',
    });
  }
}
