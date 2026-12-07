import odooApi from "@/api/odoo-api"
import { useQuery } from "@tanstack/react-query"
import { CompletedTravel } from "../type/type";

export const useCompletedTravels = (
 range: [Date, Date] | null
) => {
 const dateStart = range?.[0].toISOString().slice(0, 10);
 const dateEnd = range?.[1].toISOString().slice(0, 10);

 return useQuery({
  queryKey: ['completed-travels', dateStart, dateEnd],

  queryFn: async () => {
   const response = await odooApi.get<CompletedTravel[]>(
    '/tms_travel/completed_travels/',
    {
     params: {
      date_start: dateStart,
      date_end: dateEnd,
     },
    }
   );

   return response.data;
  },

  enabled: !!dateStart && !!dateEnd,
 });
};