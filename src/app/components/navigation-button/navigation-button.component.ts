import { Location } from '@angular/common';
import { Component, input, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { IonIcon } from "@ionic/angular/standalone";
import { CoreProvider } from 'src/app/services/core';

@Component({
  selector: 'app-navigation-button',
  templateUrl: './navigation-button.component.html',
  styleUrls: ['./navigation-button.component.scss'],
  imports: [IonicModule]
})
export class NavigationButtonComponent implements OnInit {

  text = input("Volver");
  icon = input("arrow-back-circle-outline");
  route = input("private/dashboard");

  constructor(public core: CoreProvider, private location: Location) { }

  ngOnInit() { }

  navigate() {
    if (this.route() === "back") {
      this.location.back();
    }

    this.core.navigate(this.route());
  }

}
