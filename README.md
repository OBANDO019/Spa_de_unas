# Lumi Nails Studio

Aplicación React + Node. Instala Node.js LTS y ejecuta `INICIAR-WINDOWS.bat` (Windows) o `INICIAR-MAC.command` (Mac).
Se abre en http://localhost:3000 · Panel: http://localhost:3000/admin
**Primer acceso de una instalación nueva:** admin@lumi.com / admin1234; cambia la contraseña desde Cuenta.
Desde el panel puedes crear manicuristas (cada una ve su agenda), editar nombre, duración, precio y estado de los servicios, subir o eliminar fotos y bloquear horarios. Los cambios del catálogo se muestran al volver a cargar el sitio.
Para desarrollo, `npm run dev` inicia la API y Vite; abre la dirección que Vite muestra en la terminal.

## Qué incluye
- Catálogo, galería y reserva online, con validación de horarios disponibles en el servidor.
- WhatsApp con selector de país y prefijo automático (Colombia predeterminado), validación internacional del teléfono y nombres sin números.
- Reglas: lunes a sábado, 9:00-18:00; almuerzo 13:00-14:00; anticipación mínima 2 horas y máximo 60 días. Zona horaria Colombia.
- Panel con contraseñas protegidas con scrypt, sesión en cookie HttpOnly y límite de intentos.
- Recuperación de contraseña por correo: enlace de un solo uso, válido durante 30 minutos.
- Datos en `data/db.json` y fotos en `data/uploads/`: **haz copia de la carpeta `data`**.

## Configurar correo para recuperar contraseñas

1. Copia `.env.example` como `.env` (en PowerShell: `Copy-Item .env.example .env`).
2. Completa `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` y `SMTP_FROM` con los datos de tu proveedor de correo.
3. Deja `APP_URL=http://localhost:3000` para probar localmente. En producción, usa la dirección pública HTTPS de la aplicación.
4. Reinicia el servidor para que cargue los cambios.

Para Gmail usa `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587` y `SMTP_SECURE=false`; `SMTP_USER` y la dirección de `SMTP_FROM` deben ser tu cuenta Gmail. `SMTP_PASS` debe ser una contraseña de aplicación creada en la configuración de seguridad de Google (con verificación en dos pasos), no la contraseña habitual de la cuenta. No compartas esa clave. Para otros proveedores, usa sus datos SMTP; normalmente el puerto 587 usa `SMTP_SECURE=false` y el 465 `SMTP_SECURE=true`. El archivo `.env` está excluido de Git.

Si SMTP no está configurado, la solicitud de recuperación mostrará un aviso y no enviará correos.

## Publicar en internet

Usa un servidor con Node (Railway, Render o VPS), `npm install`, `npm run build` y `npm start`; configura un volumen persistente para `data/`, HTTPS y las variables de correo descritas arriba. `WHATSAPP` y `PORT` son variables opcionales.

La aplicación está diseñada para una sola instancia con base de datos en archivo; no incluye pagos en línea ni recordatorios automáticos.
