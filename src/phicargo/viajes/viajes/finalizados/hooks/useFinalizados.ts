import odooApi from "@/api/odoo-api"
import { useQuery } from "@tanstack/react-query"
import { CompletedTravel } from "../type/type";

export const useCompletedTravels = (range: [Date, Date] | null) => {
 return useQuery({
  queryKey: [
   'completed-travels',
   range?.[0].toISOString().slice(0, 10),
   range?.[1].toISOString().slice(0, 10),
  ],
  queryFn: async () => {
   const response = await odooApi.get<CompletedTravel[]>(
    '/tms_travel/completed_travels/',
    {
     params: {
      date_start: range![0].toISOString().slice(0, 10),
      date_end: range![1].toISOString().slice(0, 10),
     },
    }
   );

   return response.data;
  },
  enabled: !!range,
 });
}