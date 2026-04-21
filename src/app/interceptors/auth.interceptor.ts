import { HttpInterceptorFn, HttpEventType } from '@angular/common/http';
import { tap } from 'rxjs';
import { User } from '../models/user.model';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const userId = localStorage.getItem('userId');

  const authReq = userId
    ? req.clone({ setHeaders: { Authorization: `Bearer ${userId}` } })
    : req;

  return next(authReq).pipe(
    tap((event: any) => {
      if (
        event?.type === HttpEventType.Response &&
        event?.body &&
        req.url.includes('/users') &&
        req.method === 'GET'
      ) {
        const body = event.body as User[];
        if (Array.isArray(body) && body.length > 0) {
          const user = body[0];
          localStorage.setItem('userId', String(user.id));
          localStorage.setItem('currentUser', JSON.stringify(user));
        }
      }
    })
  );
};