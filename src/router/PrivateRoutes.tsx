import 'react-toastify/dist/ReactToastify.css';

import { Navigate, Route, Routes } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import AvailabilityRoutes from '../modules/drivers-and-vehicles/routes/AvailabilityRoutes';
import ComplaintsRoutes from '@/modules/complaints/routes/ComplaintsRoutes';
import DOReportRoutes from '@/modules/availability-report/routes/DOReportRoutes';
import DashboardsRoutes from '@/modules/dashboards/routes/DashboardRoutes';
import { LoadingPage } from '@/pages/LoadingPage';
import MainMenuPage from '@/pages/MainManuPage';
import NotFoundPage from '@/pages/NotFoundPage';
import { ReportsRoutes } from './ReportsRoutes';
import { ServiceRequestsRoutes } from '@/modules/service/routes/ServiceRequestsRoutes';
import ShiftsRoutes from '../modules/shifts/routes/ShiftsRoutes';
import { ToastContainer } from 'react-toastify';
import { Toaster } from 'react-hot-toast';
import UsersManagementRoutes from '../modules/users-management/routes/UsersManagementRoutes';
import IncidentsRoutes from '@/modules/incidents/routes/IncidentsRoutes';
import { useCheckVersion } from '@/useCheckVersion';

// Lazy load the components
const CartasPorte = lazy(
  () => import('../phicargo/maniobras/tms_waybill/cartas_porte'),
);
const NotasManiobras = lazy(
  () => import('../phicargo/maniobras/notas/notes.tsx'),
);
const ContenedoresPendientes = lazy(
  () => import('../phicargo/maniobras/tms_waybill/pendientes'),
);
const ControlManiobras = lazy(
  () => import('../phicargo/maniobras/control/control.tsx'),
);
const Nominas = lazy(() => import('../phicargo/maniobras/pagos/pagos'));
const NominasViejas = lazy(() => import('../phicargo/maniobras/pagos/pagos_viejos'));
const PreciosManiobras = lazy(
  () => import('../phicargo/maniobras/precios/precios'),
);
const Terminales = lazy(
  () => import('../phicargo/maniobras/maniobras/terminales/registros.tsx'),
);
const ControlViajesActivos = lazy(() => import('../phicargo/viajes/viajes/pages/activeTravels.tsx'));
const ControlViajesProgramados = lazy(
  () => import('../phicargo/viajes/viajes/pages/scheduledTravel.tsx'),
);
const ControlViajesFinalizados = lazy(
  () => import('../phicargo/viajes/viajes/pages/completedTravels.tsx'),
);
const ControlPDV = lazy(
  () => import('../phicargo/viajes/viajes/pages/pdvTravels.tsx'),
);
const ControlEstatusOperativos = lazy(
  () => import('../phicargo/control_estatus/ControlEstatusOperativos'),
);
const EnvioMasivoViajes = lazy(
  () => import('../phicargo/viajes/envio_masivo/index'),
);
const CorreosElectronicos = lazy(
  () => import('../phicargo/correos_electronicos/correos_electronicos'),
);
const FoliosCostosExtras = lazy(
  () => import('../phicargo/costos/folios/control'),
);
const TiposCostosExtras = lazy(
  () => import('../phicargo/costos/tipos_costos_extras/costos_extras'),
);
const NotasFoliosCostosExtras = lazy(
  () => import('../phicargo/costos/notas/notes.tsx'),
);
const PagosEstadiasOperadores = lazy(
  () => import('../phicargo/viajes/estadias_operadores/folios/folios'),
);
const PeriodosPagosEstadiasOperadores = lazy(
  () => import('../phicargo/viajes/estadias_operadores/periodos/periodos'),
);
const Estadias = lazy(() => import('../phicargo/estadias/Control'));
const EstadiasInfo = lazy(() => import('../phicargo/estadias/Control.tsx'));
const Accesos = lazy(() => import('../phicargo/accesos/pages/index.tsx'));
const SolicitudesEPP = lazy(() => import('../phicargo/almacen/solicitud/index_solicitudes_epp'));
const SolicitudesAmarre = lazy(() => import('../phicargo/almacen/solicitud/index_solicitudes_amarre'));
const SolicitudesHerramientas = lazy(() => import('../phicargo/almacen/solicitud/index_solicitudes_herramientas'));
const SolicitudesLlantas = lazy(() => import('../phicargo/llantas/index_solicitudes_llantas'));
const Inventario = lazy(() => import('../phicargo/almacen/inventario/index'));
const CodigosPostales = lazy(() => import('../phicargo/viajes/codigos_postales/index'));
const ChatBot = lazy(() => import('../phicargo/chat/chat'));
const Minutas = lazy(() => import('../phicargo/minutas/control_minutas'));
const EventosGPS = lazy(() => import('../modules/vehicles/components/motum-events/VehicleEventsPage'));

const DetencionesTable = lazy(
  () => import('../phicargo/reportes/llegadas_tarde/llegadas_tarde.tsx'),
);
const ReporteDetencionesViajes = lazy(
  () => import('../phicargo/viajes/detenciones/reporte_detenciones_viajes'),
);
const TravelDetentions = lazy(
  () => import('../phicargo/reportes/llegadas_tarde/registro_detenciones.tsx'),
);
const TravelDetentionsRespaldo = lazy(
  () => import('../phicargo/reportes/llegadas_tarde/llegadas_tarde_respaldo.tsx'),
);
// const BonosOperadores = lazy(() => import('../phicargo/bonos/BonosIndex'));
const DriverBonusPage = lazy(
  () => import('@/modules/drivers/pages/DriverBonusPage'),
);
const EventosPendientes = lazy(
  () => import('@/phicargo/monitoreo/monitoreo.tsx'),
);
const CumplimientoEjecutivosViajes = lazy(() => import('../phicargo/reportes/cumplimiento/cumplimiento_ejecutivos_viajes'));
const CumplimientoEjecutivosManiobras = lazy(() => import('../phicargo/reportes/cumplimiento/index_cumplimiento_ejecutivo_maniobra'));
const Redireccion = lazy(() => import('../router/TraficoRouter'));
const RGV = lazy(() => import('../phicargo/reportes/cumplimiento_general/viajes/cumplimiento'));
const CumplimientoManiobras = lazy(() => import('../phicargo/reportes/cumplimiento_general/maniobras/index_cumplimiento'));
const CelularesTI = lazy(() => import('../phicargo/inventarioti/celulares/celulares/index'));
const EmpleadosTI = lazy(() => import('../phicargo/inventarioti/celulares/empleados/index'));
const EquipoComputoTI = lazy(() => import('../phicargo/inventarioti/celulares/equipo_computo/index'));
const AsignacionActivos = lazy(() => import('../phicargo/inventarioti/celulares/asignacion/index'));
const Asignaciones = lazy(() => import('../phicargo/inventarioti/celulares/asignacion/index'));
const AsignacionesComputo = lazy(() => import('../phicargo/inventarioti/celulares/asignacion/index_computo'));
const Lineas = lazy(() => import('../phicargo/inventarioti/celulares/lineas/index'))
const AsignacionEquipo = lazy(() => import('../phicargo/viajes/asignacion_equipo/index'))
const OnedriveAjustes = lazy(() => import('../phicargo/ajustes/onedrive'))
const Checklist = lazy(() => import('../phicargo/checklist/checklist'))
const OnedriveFiles = lazy(() => import('../phicargo/ajustes/onedrive_files.tsx'))
const TravelNotes = lazy(() => import('../phicargo/viajes/travel_notes/travel_notes.tsx'))
const Refrigerados = lazy(() => import('../phicargo/maniobras/refrigerados/tabla.tsx'))
const ChecklistRecepcionEntrega = lazy(() => import('../phicargo/checklist_recepcion_entrega/table.tsx'))
const MovInternos = lazy(() => import('../phicargo/maniobras/movimiento_internos/movimientos.tsx'))

export const PrivateRoutes = () => {
  const updateAvailable = useCheckVersion();

  return (
    <>
      {updateAvailable && (
        <div style={{
          background: "#ffcc00",
          padding: "10px",
          textAlign: "center",
          position: "fixed",
          top: 0,
          width: "100%",
          zIndex: 9999,
          fontWeight: "bold"
        }}>
          Nueva versión disponible.
          <button
            onClick={() => window.location.href = window.location.pathname + "?v=" + Date.now()}
            style={{
              marginLeft: "10px",
              padding: "6px 12px",
              backgroundColor: "#000",
              color: "#fff",
              border: "none",
              cursor: "pointer"
            }}
          >
            Recargar
          </button>
        </div>
      )}
      <Toaster />
      <ToastContainer
        toastStyle={{
          fontFamily: 'Inter',
          borderRadius: '12px',
        }} />
      <Routes>
        {/* Menú */}
        <Route path="/" element={<Navigate to="/menu" />} />
        <Route path="/menu" element={<MainMenuPage />} />

        <Route
          path="/folios_costos_extras"
          element={
            <Suspense fallback={<LoadingPage />}>
              <FoliosCostosExtras />
            </Suspense>
          }
        ></Route>

        <Route
          path="/tipos_costos_extras"
          element={
            <Suspense fallback={<LoadingPage />}>
              <TiposCostosExtras />
            </Suspense>
          }
        ></Route>

        <Route
          path="/pagos_estadias_operadores"
          element={
            <Suspense fallback={<LoadingPage />}>
              <PagosEstadiasOperadores></PagosEstadiasOperadores>
            </Suspense>
          }
        ></Route>

        <Route
          path="/periodos_pagos_estadias_operadores"
          element={
            <Suspense fallback={<LoadingPage />}>
              <PeriodosPagosEstadiasOperadores></PeriodosPagosEstadiasOperadores>
            </Suspense>
          }
        ></Route>

        <Route
          path="/cartas-porte"
          element={
            <Suspense fallback={<LoadingPage />}>
              <CartasPorte />
            </Suspense>
          }
        />
        <Route
          path="/control_maniobras"
          element={
            <Suspense fallback={<LoadingPage />}>
              <ControlManiobras />
            </Suspense>
          }
        />
        <Route
          path="/movimientos_internos"
          element={
            <Suspense fallback={<LoadingPage />}>
              <MovInternos></MovInternos>
            </Suspense>
          }
        />
        <Route
          path="/nominas"
          element={
            <Suspense fallback={<LoadingPage />}>
              <Nominas />
            </Suspense>
          }
        />

        <Route
          path="/nominas_viejas"
          element={
            <Suspense fallback={<LoadingPage />}>
              <NominasViejas></NominasViejas>
            </Suspense>
          }
        />

        <Route
          path="/precios"
          element={
            <Suspense fallback={<LoadingPage />}>
              <PreciosManiobras />
            </Suspense>
          }
        />
        <Route
          path="/terminales"
          element={
            <Suspense fallback={<LoadingPage />}>
              <Terminales />
            </Suspense>
          }
        />

        <Route
          path="/Viajes"
          element={
            <Suspense fallback={<LoadingPage />}>
              <Redireccion></Redireccion>
            </Suspense>
          }
        />

        <Route
          path="/ViajesActivos"
          element={
            <Suspense fallback={<LoadingPage />}>
              <ControlViajesActivos></ControlViajesActivos>
            </Suspense>
          }
        />

        <Route
          path="/ViajesFinalizados"
          element={
            <Suspense fallback={<LoadingPage />}>
              <ControlViajesFinalizados />
            </Suspense>
          }
        />
        <Route
          path="/ViajesProgramados"
          element={
            <Suspense fallback={<LoadingPage />}>
              <ControlViajesProgramados />
            </Suspense>
          }
        />

        <Route
          path="/PDV"
          element={
            <Suspense fallback={<LoadingPage />}>
              <ControlPDV></ControlPDV>
            </Suspense>
          }
        />

        <Route
          path="/controlestatus"
          element={
            <Suspense fallback={<LoadingPage />}>
              <ControlEstatusOperativos />
            </Suspense>
          }
        />

        <Route
          path="/asignacion_equipo"
          element={
            <Suspense fallback={<LoadingPage />}>
              <AsignacionEquipo></AsignacionEquipo>
            </Suspense>
          }
        />

        <Route
          path="/envio_masivo_viajes"
          element={
            <Suspense fallback={<LoadingPage />}>
              <EnvioMasivoViajes />
            </Suspense>
          }
        />

        <Route
          path="/travel_notes"
          element={
            <Suspense fallback={<LoadingPage />}>
              <TravelNotes></TravelNotes>
            </Suspense>
          }
        />

        <Route
          path="/cumplimiento_estatus_ejecutivos"
          element={
            <Suspense fallback={<LoadingPage />}>
              <CumplimientoEjecutivosViajes />
            </Suspense>
          }
        />

        <Route
          path="/cumplimiento_estatus_maniobras"
          element={
            <Suspense fallback={<LoadingPage />}>
              <CumplimientoManiobras></CumplimientoManiobras>
            </Suspense>
          }
        />

        <Route
          path="/cumplimiento_estatus_viajes_general"
          element={
            <Suspense fallback={<LoadingPage />}>
              <RGV></RGV>
            </Suspense>
          }
        />

        <Route
          path="/codigos_postales"
          element={
            <Suspense fallback={<LoadingPage />}>
              <CodigosPostales></CodigosPostales>
            </Suspense>
          }
        />

        <Route
          path="/cumplimiento_estatus_ejecutivos_maniobras"
          element={
            <Suspense fallback={<LoadingPage />}>
              <CumplimientoEjecutivosManiobras />
            </Suspense>
          }
        />

        <Route
          path="/CorreosElectronicos"
          element={
            <Suspense fallback={<LoadingPage />}>
              <CorreosElectronicos />
            </Suspense>
          }
        />

        <Route
          path="/estadias"
          element={
            <Suspense fallback={<LoadingPage />}>
              <Estadias />
            </Suspense>
          }
        />

        <Route
          path="/estadias_info"
          element={
            <Suspense fallback={<LoadingPage />}>
              <EstadiasInfo />
            </Suspense>
          }
        />

        <Route
          path="/bonos"
          element={
            <Suspense fallback={<LoadingPage />}>
              <DriverBonusPage />
            </Suspense>
          }
        />

        <Route
          path="/Accesos"
          element={
            <Suspense fallback={<LoadingPage />}>
              <Accesos />
            </Suspense>
          }
        />

        <Route
          path="/solicitudes_epp"
          element={
            <Suspense fallback={<LoadingPage />}>
              <SolicitudesEPP></SolicitudesEPP>
            </Suspense>
          }
        />

        <Route
          path="/solicitudes_amarre"
          element={
            <Suspense fallback={<LoadingPage />}>
              <SolicitudesAmarre></SolicitudesAmarre>
            </Suspense>
          }
        />

        <Route
          path="/solicitudes_herramientas"
          element={
            <Suspense fallback={<LoadingPage />}>
              <SolicitudesHerramientas></SolicitudesHerramientas>
            </Suspense>
          }
        />

        <Route
          path="/solicitudes_llantas"
          element={
            <Suspense fallback={<LoadingPage />}>
              <SolicitudesLlantas></SolicitudesLlantas>
            </Suspense>
          }
        />

        <Route
          path="/inventario"
          element={
            <Suspense fallback={<LoadingPage />}>
              <Inventario></Inventario>
            </Suspense>
          }
        />

        <Route
          path="/EventosPendientes"
          element={
            <Suspense fallback={<LoadingPage />}>
              <EventosPendientes />
            </Suspense>
          }
        />

        <Route
          path="/detenciones"
          element={
            <Suspense fallback={<LoadingPage />}>
              <DetencionesTable />
            </Suspense>
          }
        />

        <Route
          path="/reporte_detenciones"
          element={
            <Suspense fallback={<LoadingPage />}>
              <ReporteDetencionesViajes />
            </Suspense>
          }
        />

        <Route
          path="/travel_detentions"
          element={
            <Suspense fallback={<LoadingPage />}>
              <TravelDetentions></TravelDetentions>
            </Suspense>
          }
        />

        <Route
          path="/travel_detentions_respaldo"
          element={
            <Suspense fallback={<LoadingPage />}>
              <TravelDetentionsRespaldo></TravelDetentionsRespaldo>
            </Suspense>
          }
        />

        <Route
          path="/chatbot"
          element={
            <Suspense fallback={<LoadingPage />}>
              <ChatBot></ChatBot>
            </Suspense>
          }
        />


        <Route
          path="/celulares"
          element={
            <Suspense fallback={<LoadingPage />}>
              <CelularesTI></CelularesTI>
            </Suspense>
          }
        />

        <Route
          path="/empleados_ti"
          element={
            <Suspense fallback={<LoadingPage />}>
              <EmpleadosTI></EmpleadosTI>
            </Suspense>
          }
        />

        <Route
          path="/equipo_computo_ti"
          element={
            <Suspense fallback={<LoadingPage />}>
              <EquipoComputoTI></EquipoComputoTI>
            </Suspense>
          }
        />

        <Route
          path="/asignacion_activos"
          element={
            <Suspense fallback={<LoadingPage />}>
              <AsignacionActivos></AsignacionActivos>
            </Suspense>
          }
        />


        <Route
          path="/asignaciones"
          element={
            <Suspense fallback={<LoadingPage />}>
              <Asignaciones></Asignaciones>
            </Suspense>
          }
        />

        <Route
          path="/asignaciones_computo"
          element={
            <Suspense fallback={<LoadingPage />}>
              <AsignacionesComputo></AsignacionesComputo>
            </Suspense>
          }
        />

        <Route
          path="/lineas"
          element={
            <Suspense fallback={<LoadingPage />}>
              <Lineas></Lineas>
            </Suspense>
          }
        />

        <Route
          path="/minutas"
          element={
            <Suspense fallback={<LoadingPage />}>
              <Minutas></Minutas>
            </Suspense>
          }
        />

        <Route
          path="/eventos_gps"
          element={
            <Suspense fallback={<LoadingPage />}>
              <EventosGPS></EventosGPS>
            </Suspense>
          }
        />

        <Route
          path="/onedrive_ajutes"
          element={
            <Suspense fallback={<LoadingPage />}>
              <OnedriveAjustes></OnedriveAjustes>
            </Suspense>
          }
        />


        <Route
          path="/contenedores_pendientes"
          element={
            <Suspense fallback={<LoadingPage />}>
              <ContenedoresPendientes></ContenedoresPendientes>
            </Suspense>
          }
        />

        <Route
          path="/checklist"
          element={
            <Suspense fallback={<LoadingPage />}>
              <Checklist></Checklist>
            </Suspense>
          }
        />

        <Route
          path="/onedrive_files"
          element={
            <Suspense fallback={<LoadingPage />}>
              <OnedriveFiles></OnedriveFiles>
            </Suspense>
          }
        />

        <Route
          path="/refrigerados"
          element={
            <Suspense fallback={<LoadingPage />}>
              <Refrigerados></Refrigerados>
            </Suspense>
          }
        />


        <Route
          path="/checklist_recepcion_entrega"
          element={
            <Suspense fallback={<LoadingPage />}>
              <ChecklistRecepcionEntrega></ChecklistRecepcionEntrega>
            </Suspense>
          }
        />


        <Route
          path="/notas_folios_costos_extras"
          element={
            <Suspense fallback={<LoadingPage />}>
              <NotasFoliosCostosExtras></NotasFoliosCostosExtras>
            </Suspense>
          }
        />

        <Route
          path="/notas_maniobras"
          element={
            <Suspense fallback={<LoadingPage />}>
              <NotasManiobras></NotasManiobras>
            </Suspense>
          }
        />

        {/* Modulo de reportes */}
        {ReportsRoutes()}

        {/* Dashboards */}
        {DashboardsRoutes()}

        {/* Módulo de turnos */}
        {UsersManagementRoutes()}

        {/* Módulo de disponibilidad */}
        {AvailabilityRoutes()}

        {/* Módulo de turnos */}
        {ShiftsRoutes()}

        {/* Reporte de Operaciones Diarias (Disponibilidad) */}
        {DOReportRoutes()}

        {/* Solicitudes de Servicio */}
        {ServiceRequestsRoutes()}

        {/* Módulo de quejas */}
        {ComplaintsRoutes()}

        {/* Módulo de incidencias */}
        {IncidentsRoutes()}

        {/* Ruta para manejar rutas no válidas */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
};

