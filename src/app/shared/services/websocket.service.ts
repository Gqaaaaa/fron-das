import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';

@Injectable({
    providedIn: 'root'
})
export class WebSocketService {
    private stompClient: any;
    private connected: boolean = false;
    private pendingSubscriptions: { topic: string; observer: any }[] = [];

    constructor() {
        this.initWebSocket();
    }

    private initWebSocket(): void {
        const socket = new SockJS('https://das-backend-poss.onrender.com/ws-chilis');
        this.stompClient = Stomp.over(socket);
       this.stompClient.debug = () => {}; // Mantiene desactivados los logs de STOMPlogs de depuración en consola

        this.stompClient.connect({}, () => {
            this.connected = true;

            // Procesar suscripciones que se intentaron hacer antes de conectar
            this.pendingSubscriptions.forEach(sub => {
                this.subscribeToTopic(sub.topic, sub.observer);
            });
            this.pendingSubscriptions = [];

        }, (error: any) => {
            this.connected = false;
            console.error('Error de conexión WebSocket, reconectando...', error);
            setTimeout(() => this.initWebSocket(), 3000);
        });
    }

    private subscribeToTopic(topic: string, observer: any): void {
        this.stompClient.subscribe(topic, (message: any) => {
            if (message.body) {
                observer.next(JSON.parse(message.body));
            }
        });
    }

    /**
     * Permite escuchar cualquier canal en tiempo real (Ej: '/topic/mesas', '/topic/cocina')
     */
    listen(topic: string): Observable<any> {
        return new Observable(observer => {
            if (this.connected && this.stompClient) {
                this.subscribeToTopic(topic, observer);
            } else {
                // Si aún no conecta, lo encola para suscribirse en cuanto establezca la conexión
                this.pendingSubscriptions.push({ topic, observer });
            }
        });
    }

    /**
     * Envía un evento al backend si fuera necesario
     */
    sendEvent(destination: string, payload: any): void {
        if (this.stompClient && this.connected) {
            this.stompClient.send(destination, {}, JSON.stringify(payload));
        }
    }
}