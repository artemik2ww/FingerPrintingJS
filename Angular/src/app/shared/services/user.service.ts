import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { DeleteResponse, ScanRequest, ScanResponse, UserRecord } from '../interfaces/interfaces';
import { HTTPService } from './http.service';

@Service()
export class UserService {
  private readonly httpService = inject(HTTPService);

  getUsers(): Observable<UserRecord[]> {
    return this.httpService.getUsers();
  }

  getUser(id: string): Observable<UserRecord> {
    return this.httpService.getUser(id);
  }

  saveScan(request: ScanRequest): Observable<ScanResponse> {
    return this.httpService.saveScan(request);
  }

  deleteUser(id: string): Observable<DeleteResponse> {
    return this.httpService.deleteUser(id);
  }
}
