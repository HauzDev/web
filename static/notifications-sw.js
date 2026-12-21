// Só cuida do clique nas notificações: não intercepta pedidos nem guarda nada em cache.
self.addEventListener('notificationclick', (event) => {
	event.notification.close();
	const data = event.notification.data ?? {};
	const scope = self.registration.scope.replace(/\/$/, '');
	event.waitUntil(
		self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (windows) => {
			const tab = windows.find((client) => client.url.startsWith(scope));
			if (!tab) return self.clients.openWindow(scope + (data.path ?? '/notifications'));
			// A aba navega sozinha, sem recarregar o app.
			tab.postMessage({ type: 'hauz-notification', ...data });
			return tab.focus();
		})
	);
});
