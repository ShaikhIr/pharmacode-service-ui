import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { User } from '@core/models/user.model';
import { RoleName } from '@core/models/role.model';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { TableActionEvent } from '@shared/components/data-table/models/table-action.model';
import { DEFAULT_TABLE_QUERY, TableQuery } from '@shared/components/data-table/models/table-query.model';
import { UsersFacade } from '../../services/users.facade';
import { CreateUserRequest } from '../../services/users.service';
import { createUserTableConfig } from '../../configs/user-table.config';
import { UserRolesDialogComponent } from '../../components/user-roles-dialog/user-roles-dialog.component';
import { CreateUserDialogComponent } from '../../components/create-user-dialog/create-user-dialog.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    TagModule,
    TranslateModule,
    PageHeaderComponent,
    DataTableComponent,
    UserRolesDialogComponent,
    CreateUserDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss'],
})
export class UserListComponent {
  protected readonly facade = inject(UsersFacade);
  private readonly t = inject(TranslateService);
  private readonly destroy = inject(DestroyRef);

  protected readonly tableConfig = signal(createUserTableConfig(this.t));

  protected readonly editing = signal<User | null>(null);
  protected readonly rolesDialogOpen = computed(() => this.editing() !== null);
  
  protected readonly createDialogOpen = signal(false);

  private currentQuery: TableQuery = { ...DEFAULT_TABLE_QUERY };

  constructor() {
    this.t.onLangChange.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => {
      this.tableConfig.set(createUserTableConfig(this.t));
    });
  }

  onQueryChange(query: TableQuery): void {
    this.currentQuery = query;
    this.facade.load(query);
  }

  onAction(event: TableActionEvent<User>): void {
    if (event.key === 'assign-roles') this.editing.set(event.row);
  }

  onSave(payload: { id: number; roles: RoleName[] }): void {
    this.facade.assignRoles(payload.id, payload.roles);
    this.editing.set(null);
  }

  onRolesDialogVisibility(visible: boolean): void {
    if (!visible) this.editing.set(null);
  }

  onCreateUser(): void {
    this.createDialogOpen.set(true);
  }

  onCreateSave(request: CreateUserRequest): void {
    this.facade.create(request);
    this.createDialogOpen.set(false);
  }

  onCreateDialogVisibility(visible: boolean): void {
    this.createDialogOpen.set(visible);
  }

  onRefresh(): void {
    this.facade.refresh(this.currentQuery);
  }

  protected roleSeverity(role: RoleName): 'info' | 'warning' {
    return role === RoleName.ADMIN ? 'warning' : 'info';
  }
}
