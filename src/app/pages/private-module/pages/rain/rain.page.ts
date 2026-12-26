import { Component, OnInit } from '@angular/core';
import { EditRainLogDto, RainLog, RainSeasonSummaryDto, SeasonLitersDto } from 'src/app/services/api/models';
import { CoreProvider } from 'src/app/services/core';
import { DatePipe } from '@angular/common';

export interface RainSeasons {
  [season: string]: RainLog[];
}
export interface SeasonsTotalLiters {
  [season: string]: number;
}

@Component({
  selector: 'app-rain',
  templateUrl: './rain.page.html',
  styleUrls: ['./rain.page.scss'],
  standalone: false
})
export class RainPage implements OnInit {
  formMode: "hidden" | "insert" | "edit" = 'hidden';
  selectedTab = '';
  rainDate = new Date().toISOString();
  liters!: number | null;
  editingRainLog: RainLog;
  //Properties to manage the animation of a new rain log
  newLogPosition: number | null = null;
  deleteLogPosition: number | null = null;

  isLoading: boolean = false;

  rainSeasons: RainSeasons = {};
  previousRainLogs: RainLog[] = [];
  seasonsTotalLiters: SeasonsTotalLiters = {};

  isOlderSeason: boolean = false;

  seasonsSummary: RainSeasonSummaryDto[] = [];

  constructor(public core: CoreProvider, private datePipe: DatePipe) {}

  ngOnInit() {
    if (!this.core.season.currentSeason) this.core.season.setCurrentSeason();
    this.selectedTab = this.core.season.currentSeason;

    this.updateSeason(this.selectedTab, false);

    this.loadSeasonsSummary();
  }

  manageRainForm() {
    switch (this.formMode) {
      case 'insert':
        this.saveRainLog();
        break;
      case 'edit':
        this.editRainLog();
        break;

      default:
        break;
    }
  }

  changeSeason(season: string) {
    this.selectedTab = season;
    this.isOlderSeason = this.core.season.isOlderSeason(this.selectedTab);

    if (!this.rainSeasons[season]) {
      this.updateSeason(season, false);
    }

    this.formMode = 'hidden';
  }

  saveRainLog() {
    this.core.rain.saveRainLog({
      date: this.rainDate, liters: this.liters!, seasonName: this.selectedTab
    }, () => {
      this.previousRainLogs = this.rainSeasons[this.selectedTab];
      this.updateSeason(this.selectedTab, true);
      this.liters = null;
      this.rainDate = '';

      this.formMode = 'hidden';
      this.loadSeasonsSummary();
    }, (err: any) => {
      console.log(err);
    });
  }

  setEditForm(id: number) {
    this.formMode = 'edit';

    var logToEdit: RainLog = this.rainSeasons[this.selectedTab].find(x => x.id === id);
    if (!logToEdit) {
      console.error('No se encontró el registro en el array local');
      return;
    }

    this.liters = logToEdit.liters;
    this.rainDate = logToEdit.date;
    this.editingRainLog = logToEdit;
  }

  editRainLog() {
    var rainLogDto: EditRainLogDto = { id: this.editingRainLog.id, seasonName: this.selectedTab, date: this.rainDate, liters: this.liters };

    this.core.rain.editRainLog(rainLogDto,
      () => {
        this.updateSeason(this.selectedTab, false);

        this.liters = null;
        this.rainDate = '';
        this.formMode = 'hidden';

        this.loadSeasonsSummary();
      }, (err: any) => {
        console.log(err);
      }
    )
  }

  async deleteRainLog(id: number) {
    this.newLogPosition = null;

    let alert = this.core.alertCtrl.create({
      header: "Confirmación",
      message: "¿Está seguro de que desea eliminar el registro?",
      buttons: [
        {
          text: "Eliminar",
          role: "confirm",
          handler: () => {
            this.core.rain.deleteRainLog({ id },
              () => {
                this.previousRainLogs = this.rainSeasons[this.selectedTab];
                this.updateSeason(this.selectedTab, false, true);

                this.loadSeasonsSummary();
              }, (err: any) => {
                console.log(err);
              }
            );
          }
        },
        {
          text: "Cancelar",
          role: "cancel"
        }
      ]
    });

    (await alert).present();
  }

  updateSeason(season: string, animation: boolean, deleting: boolean = false) {
    this.isLoading = true;

    this.core.rain.findBySeason({ seasonName: season },
      (res: RainLog[]) => {
        if (res.length) {
          if (deleting) {
            document.getElementById(`${this.deleteLogPosition}`)?.classList.add('disappearTr');

            setTimeout(() => {
              this.rainSeasons[season] = res;
              this.deleteLogPosition = null;
            }, 2000);
          } else {
            if (animation) {
              this.newLogPosition = this.core.findNewIndex(res, this.previousRainLogs);
            }
            this.rainSeasons[season] = res;
          }
        } else {
          delete this.rainSeasons[season];
        }

        this.updateSeasonLiters();
        this.isLoading = false;

      }, (err: any) => {
        if (err.status === 404) {
          // There are no logs
          this.rainSeasons[season] = [];
          this.updateSeasonLiters();

        } else {
          console.log(err);
          this.core.errorToast(null, "Ha habido un problema al obtener los registros de lluvia en la temporada " + season, 5000);
        }

        this.isLoading = false;
      }
    );
  }

  changeDate(event: any) {
    this.previousRainLogs = [];
    this.rainDate = event.detail.value;
  }

  updateSeasonLiters() {
    this.core.rain.seasonLiters({ seasonName: this.selectedTab },
      (res: SeasonLitersDto) => {
        if (res.liters) {
          this.seasonsTotalLiters[this.selectedTab] = res.liters || 0;

          if (this.selectedTab === this.core.season.currentSeason) {
            this.core.season.currentSeasonLiters = res.liters || 0;
          }
        }
      }, (err: any) => {
        console.log(err)
      }
    );
  }

  loadSeasonsSummary() {
    this.core.rain.seasonsSummary(
      {  },
      (res: RainSeasonSummaryDto[]) => {
        this.seasonsSummary = res;
      },
      (err: any) => console.error(err)
    );
  }
}
