import { Injectable } from '@angular/core';
import { AuthService } from './auth/auth.service';
import { AlertController, IonLoading, NavController, PopoverController, ToastController } from '@ionic/angular';
import { SeasonsService } from './seasons.service';
import { RainLog } from './api/models';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { RainService } from './rain.service';
import { CueService } from './cue.service';
import { HttpClient } from '@angular/common/http';
import { ApiConfiguration } from './api/api-configuration';
import { OliveTicketService } from './olive-ticket.service';
import { BalanceService } from './balance.service';

@Injectable({ providedIn: 'root' })
export class CoreProvider {

  constructor(
    public auth: AuthService,
    public season: SeasonsService,
    public rain: RainService,
    public cue: CueService,
    public oliveTicket: OliveTicketService,
    public balance: BalanceService,

    public navCtrl: NavController,
    public toastCtrl: ToastController,
    public popoverCtrl: PopoverController,
    public alertCtrl: AlertController,
    public datePipe: DatePipe,
    public router: Router,
    public http: HttpClient,
    public apiConfig: ApiConfiguration
  ) {
    this.auth.init(this);
    this.season.init(this);
    this.rain.init(this);
    this.cue.init(this);
    this.oliveTicket.init(this);
    this.balance.init(this);
  }

  public get user() {
    return this.auth.user || undefined;
  };
  public get isLoggedIn() { return this.auth.token !== ''; };

  public get isDark(): boolean {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  public findNewIndex(newArray: RainLog[], oldArray: RainLog[]) {
    if (oldArray) {
      for (let i = 0; i < newArray.length; i++) {
        if (!oldArray[i]) return i;
        if (newArray[i].id !== oldArray[i].id) {
          return i;
        }
      }
    }
    return null;
  }

  public async errorToast(loading?: IonLoading, message: any | string = null, duration: number = 10000) {
    if (loading) { loading.dismiss(); }

    if (typeof message != 'string' && message != null) {
      if (message.status && message.status === 401 && this.isLoggedIn) {
        this.auth.logout(() => this.navCtrl.navigateRoot('/login?msg=expired'));
      }
      message = this.fetchErrMsg(message.error);
    }

    return await (await this.toastCtrl.create({
      message: message || 'Se ha producido un error, inténtelo de nuevo más tarde',
      duration: duration || 5000,
      color: 'danger',
      buttons: [{ text: 'OK', role: 'cancel' }]
    })).present();
  }

  public fetchErrMsg(err: any) {
    if (err.error) {return err.error;}
    if (err.errors) {
      let msg = 'Se han producido los siguientes errores: ';
      // eslint-disable-next-line guard-for-in
      for (const itm in err.errors) {
        msg += '\n- '+err.errors[itm].toString();
      }
      return msg;
    }
    if (Object.getPrototypeOf(err).toString().indexOf('ProgressEvent')) {
      return 'Se ha producido un error de comunicación, por favor, compruebe su conexión.';
    }
  }

  navigate(route: string) {
    this.navCtrl.navigateForward(route);
  }
}
