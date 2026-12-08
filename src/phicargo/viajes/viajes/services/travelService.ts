import odooApi from "@/api/odoo-api";
import { ActiveTravel, CompletedTravel, PDVTravel, ScheduledTravel } from "../type/type";

export const getActiveTravels = async (): Promise<ActiveTravel[]> => {
 const { data } = await odooApi.get<ActiveTravel[]>('/tms_travel/active_travels/');
 return data;
}

export const getCompletedTravels = async (
 dateStart: string,
 dateEnd: string
): Promise<CompletedTravel[]> => {
 const { data } = await odooApi.get<CompletedTravel[]>(
  '/tms_travel/completed_travels/',
  {
   params: {
    date_start: dateStart,
    date_end: dateEnd,
   },
  }
 );

 return data;
};

export const getPDVTravels = async (
 dateStart: string,
 dateEnd: string
): Promise<PDVTravel[]> => {
 const { data } = await odooApi.get<PDVTravel[]>('/tms_waybill/pdv/',
  {
   params: {
    date_start: dateStart,
    date_end: dateEnd,
   }
  });

 return data;
}

export const getScheduledTravels = async (
 dateStart: string,
 dateEnd: string
): Promise<ScheduledTravel[]> => {
 const { data } = await odooApi.get<ScheduledTravel[]>('/tms_travel/scheduled_travels/',
  {
   params: {
    date_start: dateStart,
    date_end: dateEnd,
   }
  });

 return data;
}