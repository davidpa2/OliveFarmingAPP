import { DatePipe } from '@angular/common';
import { AfterViewInit, Component, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IonAccordionGroup, IonContent } from '@ionic/angular';
import { EditOliveTicketDto, OliveTicket, OliveTicketCreateDto, SeasonKilogramsDto } from 'src/app/services/api/models';
import { CoreProvider } from 'src/app/services/core';
import { SeasonSummaryDto } from 'src/app/services/api/models';

export interface OliveTicketsSeasons {
  [season: string]: OliveTicket[];
}
export interface SeasonsTotalKilograms {
  [season: string]: number;
}

@Component({
  selector: 'app-olive-tickets',
  templateUrl: './olive-tickets.page.html',
  styleUrls: ['./olive-tickets.page.scss'],
  standalone: false
})
export class OliveTicketsPage implements OnInit, AfterViewInit {
  @ViewChildren(IonContent) contents!: QueryList<IonContent>;
  content!: IonContent;

  formMode: 'hidden' | 'insert' | 'edit' = 'hidden';
  selectedTab = '';
  editingOliveTicket: OliveTicket | null = null;

  newLogPosition: number | null = null;
  deleteLogPosition: number | null = null;

  isLoading: boolean = false;
  isOlderSeason: boolean = false;

  oliveTicketSeasons: OliveTicketsSeasons = {};
  previousOliveTickets: OliveTicket[] = [];
  seasonsTotalKilograms: SeasonsTotalKilograms = {};

  ticketForm: FormGroup;

  @ViewChild('accordionGroup', { static: false }) accordionGroup!: IonAccordionGroup;

  seasonsSummary: SeasonSummaryDto[] = [];

  readonly productOptions: string[] = [
    'IGC Octubre',
    'IGC Noviembre',
    'IGC Diciembre',
    'IGC Enero',
    'IGC Suelo'
  ];
  readonly varietyOptions: string[] = ['Picual', 'Picuda'];

  constructor(
    public core: CoreProvider,
    private datePipe: DatePipe,
    private fb: FormBuilder
  ) {
    this.ticketForm = this.fb.group({
      ticketNumber: [null as number | null, [Validators.required, Validators.min(1)]],
      date: [new Date().toISOString(), Validators.required],
      kilograms: [null as number | null, [Validators.required, Validators.min(1)]],
      product: [null as string | null, Validators.required],
      state: ['Árbol (vuelo)', Validators.required],
      efficiency: [null as number | null, [Validators.min(0), Validators.max(100)]],
      totalOil: [null as number | null, [Validators.min(0)]],
      acidityPercentage: [null as number | null, [Validators.min(0), Validators.max(100)]],
      grease: [null as number | null, [Validators.min(0), Validators.max(100)]],
      oliveTrees: [null as number | null, [Validators.min(0)]],
      variety: ['Picual', Validators.required],
      description: ['']
    });

  }

  ngOnInit() {
    if (!this.core.season.currentSeason) this.core.season.setCurrentSeason();
    this.selectedTab = this.core.season.currentSeason;

    this.updateSeason(this.selectedTab, false);

    this.loadSeasonsSummary();
  }

  ngAfterViewInit() {
    this.content = this.contents.last;
  }

  openInsertForm() {
    this.editingOliveTicket = null;
    this.resetForm();
    this.formMode = 'insert';
  }

  resetForm() {
    this.ticketForm.reset({
      ticketNumber: null,
      date: new Date().toISOString(),
      kilograms: null,
      product: null,
      state: 'Árbol',
      efficiency: null,
      totalOil: null,
      acidityPercentage: null,
      grease: null,
      oliveTrees: null,
      variety: 'Picual',
      description: ['']
    });
  }

  // Recalculate totalOil when kilograms or efficiency changes, 
  calculateTotalOil() {
    const kg = Number(this.ticketForm.get('kilograms')?.value);
    const eff = Number(this.ticketForm.get('efficiency')?.value);

    if (kg > 0 && eff > 0) {
      const oil = Math.round(kg * (eff / 100) * 100) / 100;
      this.ticketForm.patchValue({ totalOil: oil }, { emitEvent: false });
    }
  }

  manageTicketForm() {
    if (this.ticketForm.invalid) return;

    if (this.formMode === 'insert') {
      this.saveOliveTicket();
    } else if (this.formMode === 'edit') {
      this.editOliveTicket();
    }
  }

  changeSeason(season: string) {
    this.selectedTab = season;
    this.isOlderSeason = this.core.season.isOlderSeason(this.selectedTab);

    if (!this.oliveTicketSeasons[season]) {
      this.updateSeason(season, false);
    }

    this.formMode = 'hidden';

    this.allExpanded = false;
    this.toggleAccordionGroup(false);
  }

  saveOliveTicket() {
    const raw = this.ticketForm.getRawValue();

    const dto: OliveTicketCreateDto = {
      seasonName: this.selectedTab,
      ticketNumber: Number(raw.ticketNumber),
      date: raw.date,
      kilograms: Number(raw.kilograms),
      product: raw.product,
      state: raw.state,
      efficiency: Number(raw.efficiency) || 0,
      totalOil: Number(raw.totalOil) || 0,
      acidityPercentage: Number(raw.acidityPercentage) || 0,
      grease: Number(raw.grease) || 0,
      oliveTrees: Number(raw.oliveTrees) || 0,
      variety: raw.variety || 'Picual',
      description: raw.description.toString().trim() || null
    };

    this.core.oliveTicket.saveOliveTicket(
      dto,
      () => {
        this.previousOliveTickets = this.oliveTicketSeasons[this.selectedTab] || [];
        this.updateSeason(this.selectedTab, true);
        this.resetForm();
        this.formMode = 'hidden';

        this.loadSeasonsSummary()
      },
      (err: any) => {
        console.error(err);
        this.core.errorToast(null, 'Error al guardar el vale de aceituna', 4000);
      }
    );
  }

  setEditForm(id: number) {
    const ticketToEdit = this.oliveTicketSeasons[this.selectedTab]?.find(x => x.id === id);
    if (!ticketToEdit) {
      console.error('No se encontró el vale en el array local');
      return;
    }

    this.editingOliveTicket = ticketToEdit;
    this.formMode = 'edit';

    this.ticketForm.patchValue({
      ticketNumber: ticketToEdit.ticketNumber,
      date: ticketToEdit.date,
      kilograms: ticketToEdit.kilograms,
      product: ticketToEdit.product,
      state: ticketToEdit.state,
      efficiency: ticketToEdit.efficiency || null,
      totalOil: ticketToEdit.totalOil || null,
      acidityPercentage: ticketToEdit.acidityPercentage || null,
      grease: ticketToEdit.grease || null,
      oliveTrees: ticketToEdit.oliveTrees || null,
      variety: ticketToEdit.variety || 'Picual',
      description: ticketToEdit.description || '',
    });

    this.scrollToTop();
  }

  editOliveTicket() {
    if (!this.editingOliveTicket) return;

    const raw = this.ticketForm.getRawValue();
    const dto: EditOliveTicketDto = {
      id: this.editingOliveTicket.id,
      seasonName: this.selectedTab,
      ticketNumber: Number(raw.ticketNumber),
      date: raw.date,
      kilograms: Number(raw.kilograms),
      product: raw.product,
      state: raw.state,
      efficiency: Number(raw.efficiency) || 0,
      totalOil: Number(raw.totalOil) || 0,
      acidityPercentage: Number(raw.acidityPercentage) || 0,
      grease: Number(raw.grease) || 0,
      oliveTrees: Number(raw.oliveTrees) || 0,
      variety: raw.variety || 'Picual',
      description: raw.description.toString().trim() || null
    };

    this.core.oliveTicket.editOliveTicket(
      dto,
      () => {
        this.updateSeason(this.selectedTab, false);
        this.resetForm();
        this.editingOliveTicket = null;
        this.formMode = 'hidden';

        this.loadSeasonsSummary()
      },
      (err: any) => {
        console.error(err);
        this.core.errorToast(null, 'Error al editar el vale de aceituna', 4000);
      }
    );
  }

  async deleteOliveTicket(id: number) {
    this.newLogPosition = null;

    const alert = await this.core.alertCtrl.create({
      header: 'Confirmación',
      message: '¿Está seguro de que desea eliminar este vale de aceituna?',
      buttons: [
        {
          text: 'Eliminar',
          role: 'confirm',
          handler: () => {
            this.core.oliveTicket.deleteOliveTicket(
              { id },
              () => {
                this.previousOliveTickets = this.oliveTicketSeasons[this.selectedTab];
                this.updateSeason(this.selectedTab, false, true);

                this.loadSeasonsSummary()
              },
              (err: any) => console.error(err)
            );
          }
        },
        {
          text: 'Cancelar',
          role: 'cancel'
        }
      ]
    });

    await alert.present();
  }

  updateSeason(season: string, animation: boolean, deleting: boolean = false) {
    this.isLoading = true;

    this.core.oliveTicket.findBySeason(
      { seasonName: season },
      (res: OliveTicket[]) => {
        if (res.length) {
          if (deleting) {
            document.getElementById(`${this.deleteLogPosition}`)?.classList.add('disappearTr');

            setTimeout(() => {
              this.oliveTicketSeasons[season] = res;
              this.deleteLogPosition = null;
            }, 2000);

          } else {
            if (animation) {
              this.newLogPosition = this.core.findNewIndex(res, this.previousOliveTickets);
            }

            this.oliveTicketSeasons[season] = res;
          }
        } else {
          delete this.oliveTicketSeasons[season];
        }

        this.updateSeasonKilograms();
        this.isLoading = false;
      },
      (err: any) => {
        if (err.status === 404) {
          this.oliveTicketSeasons[season] = [];
          this.seasonsTotalKilograms[season] = 0;
          this.updateSeasonKilograms();
        } else {
          console.error(err);
          this.core.errorToast(null, 'Ha habido un problema al obtener los vales de la temporada ' + season, 5000);
        }

        this.isLoading = false;
      }
    );
  }

  changeDate(event: any) {
    this.previousOliveTickets = [];
    this.ticketForm.patchValue({ date: event.detail.value });
  }

  updateSeasonKilograms() {
    this.core.oliveTicket.seasonKilograms(
      { seasonName: this.selectedTab },
      (res: SeasonKilogramsDto) => {
        this.seasonsTotalKilograms[this.selectedTab] = res.kilograms || 0;

        if (this.selectedTab === this.core.season.currentSeason) {
          this.core.season.currentSeasonKilograms = res.kilograms || 0;
        }
      },
      (err: any) => console.error(err)
    );
  }

  getTotalOliveTrees(season: string): number {
    const tickets = this.oliveTicketSeasons[season];
    if (!tickets?.length) return 0;
    return tickets.reduce((sum, t) => sum + (t.oliveTrees || 0), 0);
  }

  toggleAccordionGroup(expand: boolean) {
    this.scrollToTop();

    if (expand) {
      var array: string[] = []

      this.oliveTicketSeasons[this.selectedTab].forEach(group => {
        array.push(group.id + "");
      });

      this.accordionGroup.value = array;      
    } else {
      this.accordionGroup.value = [];
    }
  }

  allExpanded = false;
  toggleAllAccordions() {
    this.allExpanded = !this.allExpanded;
    this.toggleAccordionGroup(this.allExpanded);
  }

  scrollToTop() {
    this.content.scrollToTop(500);
  }

  loadSeasonsSummary() {
    this.core.oliveTicket.seasonsSummary(
      {  },
      (res: SeasonSummaryDto[]) => {
        this.seasonsSummary = res;
      },
      (err: any) => console.error(err)
    );
  }

}