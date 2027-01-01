import { Component, OnInit } from '@angular/core';
import {
  BalanceSeasonSummaryDto,
  EditFinancialRecordDto,
  FinancialRecord,
  OliveTicket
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



  // Olive tickets expense
  isEstimating = false;
  private readonly estimatePrefix = 'Recolección estimada (';

  openHarvestEstimator() {
    this.isEstimating = true;

    this.core.oliveTicket.findBySeason(
      { seasonName: this.selectedTab },
      (tickets: OliveTicket[]) => {
        this.isEstimating = false;

        // Contamos fechas distintas (YYYY-MM-DD) para no cobrar doble si hubo 2 remolques el mismo día
        const uniqueDays = new Set(
          (tickets || [])
            .filter(t => !!t.date)
            .map(t => String(t.date).split('T')[0])
        );

        if (uniqueDays.size === 0) {
          this.showNoTicketsAlert();
          return;
        }

        this.askDailyCost(uniqueDays.size);
      },
      (err: any) => {
        this.isEstimating = false;
        if (err.status === 404) {
          this.showNoTicketsAlert();
        } else {
          console.error(err);
          this.core.errorToast(undefined, 'Error al consultar los vales de la temporada ' + this.selectedTab, 4000);
        }
      }
    );
  }

  private async showNoTicketsAlert() {
    const alert = await this.core.alertCtrl.create({
      header: 'Sin vales registrados',
      message: `No hay vales de aceituna en la temporada ${this.selectedTab} para calcular las jornadas de recolección.`,
      buttons: ['Entendido']
    });
    await alert.present();
  }

  private async askDailyCost(days: number) {
    const alert = await this.core.alertCtrl.create({
      header: 'Estimar gasto por jornadas',
      message: `Se han detectado ${days} ${days === 1 ? 'jornada' : 'jornadas'} con vales en la campaña ${this.selectedTab}. Indica el coste aproximado por día (€):`,
      inputs: [
        {
          name: 'dailyCost',
          type: 'number',
          placeholder: 'Ej. 25 (gasolina, portes, desayunos...)',
          attributes: { min: 0, step: 'any' }
        }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Calcular',
          handler: (data) => {
            const dailyCost = parseFloat(String(data.dailyCost).replace(',', '.'));
            if (isNaN(dailyCost) || dailyCost <= 0) {
              return false; // Mantiene el popup abierto si el valor no es válido
            }

            this.applyEstimatedExpense(days, dailyCost);
            return true;
          }
        }
      ]
    });

    await alert.present();
  }

  private async applyEstimatedExpense(days: number, dailyCost: number) {
    const total = Math.round(days * dailyCost * 100) / 100;
    const description = `${this.estimatePrefix}${days} ${days === 1 ? 'jornada' : 'jornadas'} x ${dailyCost} €)`;

    // Detección suave de estimación previa en esta campaña
    const existing = this.currentRecords.find(
      r => r.type === 'Expense' && r.description?.startsWith(this.estimatePrefix)
    );

    if (!existing) {
      this.prefillEstimateForm('insert', description, total);
      return;
    }

    const alert = await this.core.alertCtrl.create({
      header: 'Estimación ya existente',
      message: `Ya tienes "${existing.description}" (${existing.amount} €). El nuevo cálculo son ${total} €. ¿Qué prefieres hacer?`,
      buttons: [
        {
          text: 'Actualizar existente',
          handler: () => this.prefillEstimateForm('edit', description, total, existing)
        },
        {
          text: 'Crear nuevo',
          handler: () => this.prefillEstimateForm('insert', description, total)
        },
        { text: 'Cancelar', role: 'cancel' }
      ]
    });

    await alert.present();
  }

  private prefillEstimateForm(
    mode: 'insert' | 'edit',
    description: string,
    amount: number,
    existing?: FinancialRecord
  ) {
    if (mode === 'edit' && existing) {
      this.setEditForm(existing);
    } else {
      this.editingRecord = null;
      this.recordDate = new Date().toISOString();
      this.formMode = 'insert';
    }

    this.recordType = 'Expense';
    this.recordCategory = 'Recolección / Jornales';
    this.recordDescription = description;
    this.recordAmount = amount;
  }
}