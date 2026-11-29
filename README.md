# Trayecta

Prototipo de plataforma estudiantil para el proyecto integrador de Entornos de Desarrollo de Software.

## Ejecutar el prototipo

Abre `maqueta/index.html` en el navegador. Selecciona Estudiante, Docente o Administrativo y pulsa **Ingresar**. El acceso es simulado. Los datos, incluidos los cambios de usuarios y los registros de auditoría, se mantienen en memoria y se reinician al recargar la página.

| Rol | Identidad de demostración | Funciones |
| --- | --- | --- |
| Estudiante | estudiante@utp.edu.co | Consulta de notas e historial, tutorías, solicitudes de inscripción, cancelación y habilitación |
| Docente | docente@utp.edu.co | Tutorías y asistencia, publicación de notas y registro de habilitaciones |
| Administrativo | admin@utp.edu.co | Usuarios, oferta y periodo académico, resolución de solicitudes y auditoría |

## Verificar el flujo académico

1. En **Periodo académico**, configura una ventana de habilitaciones que incluya la fecha de hoy.
2. Como estudiante, abre **Mis notas** y solicita la habilitación de Álgebra Lineal.
3. Como administrativo, aprueba la solicitud y asigna una fecha y hora futuras sin cruces con las clases.
4. Desde **Gestionar notas**, el docente puede registrar la presentación a partir de la hora programada y luego guardar una nota entre 0 y 5. La calificación HAB reemplaza la definitiva efectiva y conserva los tres cortes originales.
5. Para probar el cierre del periodo, publica los cortes pendientes de cada matrícula activa. El cierre bloquea borradores y convierte las notas publicadas en cerradas.

## Pruebas automatizadas

Con Node.js 20 o superior, ejecuta `node --check maqueta/script.js` y `node --test tests/academico.test.cjs` desde la raíz. Las pruebas cubren publicación por grupo, cierre de periodo, habilitaciones, cruces de horario y administración de usuarios.

## CI/CD conceptual

Cada pull request ejecutaría la comprobación de sintaxis y las pruebas en Node.js. Después de aprobar el pull request y pasar las comprobaciones, un flujo de publicación podría desplegar la carpeta `maqueta/` en GitHub Pages al integrar los cambios en `main`.
