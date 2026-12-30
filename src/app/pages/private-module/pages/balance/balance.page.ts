import { Component, OnInit } from '@angular/core';
import {
  BalanceSeasonSummaryDto,
  EditFinancialRecordDto,
  FinancialRecord
} from 'src/app/services/api/models';
import { CoreProvider } from 'src/app/services/core';

export interface BalanceSeasons {
  [season: string]: FinancialRecord[];
}

@Component({
  selector: 'app-balance',
  templateUrl: './balance.page.html',
  styleUrls: ['./balance.page.scss'],
  standalone: false
})
export class BalancePage implements OnInit {
  formMode: 'hidden' | 'insert' | 'edit' = 'hidden';
  selectedTab = '';
  isLoading = false;

  // Campos del formulario
  recordType: 'Expense' | 'Income' = 'Expense';
  recordCategory = '';
  recordDescription = '';
  recordAmount: number | null = null;
  recordDate = new Date().toISOString();
  editingRecord: FinancialRecord | null = null;

  // Dynamic categories
  readonly expenseCategories = [
    'Fitosanitarios / Abonos',
    'Recolección / Jornales',
    'Poda / Desbroce',
    'Gasoil / Maquinaria',
    'Impuestos / Seguros',
    'Riego / Agua',
    'Otros gastos'
  ];

  readonly incomeCategories = [
    'Liquidación Aceituna',
    'PAC / Subvenciones',
    'Venta de Aceite',
    'Otros ingresos'
  ];

  balanceSeasons: BalanceSeasons = {};
  seasonsSummary: BalanceSeasonSummaryDto[] = [];

  constructor(public core: CoreProvider) { }

  ngOnInit() {
    if (!this.core.season.currentSeason) this.core.season.setCurrentSeason();
    this.selectedTab = this.core.season.currentSeason;

    this.loadSeason(this.selectedTab);
    this.loadSeasonsSummary();
  }

  get currentCategories(): string[] {
    return this.recordType === 'Income' ? this.incomeCategories : this.expenseCategories;
  }

  get currentRecords(): FinancialRecord[] {
    return this.balanceSeasons[this.selectedTab] || [];
  }

  get totalIncome(): number {
    return this.currentRecords
      .filter(r => r.type === 'Income')
      .reduce((acc, r) => acc + (r.amount || 0), 0);
  }

  get totalExpense(): number {
    return this.currentRecords
      .filter(r => r.type === 'Expense')
      .reduce((acc, r) => acc + (r.amount || 0), 0);
  }

  get netBalance(): number {
    return this.totalIncome - this.totalExpense;
  }

  get isFormValid(): boolean {
    return !!(
      this.recordDate &&
      this.recordCategory &&
      this.recordDescription.trim() &&
      this.recordAmount &&
      this.recordAmount > 0
    );
  }

  changeSeason(season: string) {
    this.selectedTab = season;
    this.formMode = 'hidden';

    if (!this.balanceSeasons[season]) {
      this.loadSeason(season);
    }
  }

  openInsertForm() {
    this.editingRecord = null;
    this.recordType = 'Expense';
    this.recordCategory = this.expenseCategories[0];
    this.recordDescription = '';
    this.recordAmount = null;
    this.recordDate = new Date().toISOString();
    this.formMode = 'insert';
  }

  onTypeChange(event: any) {
    this.recordType = event.detail.value;
    
    // If the current category doesn't belong to the new type, select the first correct
    if (!this.currentCategories.includes(this.recordCategory)) {
      this.recordCategory = this.currentCategories[0];
    }
  }

  changeDate(event: any) {
    this.recordDate = event.detail.value;
  }

  manageForm() {
    if (!this.isFormValid) return;

    if (this.formMode === 'insert') {
      this.saveRecord();
    } else if (this.formMode === 'edit') {
      this.editRecord();
    }
  }

  saveRecord() {
    this.core.balance.create(
      {
        seasonName: this.selectedTab,
        date: this.recordDate,
        type: this.recordType,
        category: this.recordCategory,
        description: this.recordDescription.trim(),
        amount: this.recordAmount!
      },
      () => {
        this.formMode = 'hidden';
        this.loadSeason(this.selectedTab);
        this.loadSeasonsSummary();
      }
    );
  }

  setEditForm(record: FinancialRecord) {
    this.editingRecord = record;
    this.recordType = (record.type === 'Income' ? 'Income' : 'Expense');
    this.recordCategory = record.category || this.currentCategories[0];
    this.recordDescription = record.description || '';
    this.recordAmount = record.amount || null;
    this.recordDate = record.date || new Date().toISOString();
    this.formMode = 'edit';
  }

  editRecord() {
    if (!this.editingRecord?.id) return;

    const dto: EditFinancialRecordDto = {
      id: this.editingRecord.id,
      seasonName: this.selectedTab,
      date: this.recordDate,
      type: this.recordType,
      category: this.recordCategory,
      description: this.recordDescription.trim(),
      amount: this.recordAmount!
    };

    this.core.balance.edit(dto, () => {
      this.formMode = 'hidden';
      this.editingRecord = null;
      this.loadSeason(this.selectedTab);
      this.loadSeasonsSummary();
    });
  }

  async deleteRecord(id: number) {
    const alert = await this.core.alertCtrl.create({
      header: 'Confirmación',
      message: '¿Está seguro de que desea eliminar este movimiento?',
      buttons: [
        {
          text: 'Eliminar',
          role: 'confirm',
          handler: () => {
            this.core.balance.delete({ id }, () => {
              this.loadSeason(this.selectedTab);
              this.loadSeasonsSummary();
            });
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

  loadSeason(season: string) {
    this.isLoading = true;

    this.core.balance.findBySeason(
      { seasonName: season },
      (res: FinancialRecord[]) => {
        this.balanceSeasons[season] = res;
        this.isLoading = false;
      },
      (err: any) => {
        if (err.status === 404) {
          this.balanceSeasons[season] = [];
        } else {
          console.error(err);
          this.core.errorToast(undefined, 'Error al cargar el balance de la temporada ' + season, 5000);
        }
        this.isLoading = false;
      }
    );
  }

  loadSeasonsSummary() {
    this.core.balance.seasonsSummary((res) => {
      this.seasonsSummary = res;
    });
  }
}