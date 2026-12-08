import { useQuery } from "@tanstack/react-query"
import { getPDVTravels } from "../services/travelService"

export const usePDVTravels = (range: [Date, Date] | null) => {

 const dateStart = range?.[0].toISOString().slice(0, 10);
 const dateEnd = range?.[1].toISOString().slice(0, 10);

 return useQuery({
  queryKey: ['pdv-travels', dateStart, dateEnd],
  queryFn: () => getPDVTravels(dateStart!, dateEnd!),
  enabled: !!dateStart && !!dateEnd,
  staleTime: 0,
  gcTime: 0,
  refetchOnWindowFocus: 'always',
 })
}