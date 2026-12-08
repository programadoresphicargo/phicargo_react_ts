import { useQuery } from "@tanstack/react-query"
import { getScheduledTravels } from "../services/travelService"

export const useScheduledTravels = (range: [Date, Date] | null) => {

 const dateStart = range?.[0].toISOString().slice(0, 10);
 const dateEnd = range?.[1].toISOString().slice(0, 10);

 return useQuery({
  queryKey: ['scheduled-travels', dateStart, dateEnd],
  queryFn: () => getScheduledTravels(dateStart!, dateEnd!),
  enabled: !!dateStart && !!dateEnd,
  staleTime: 0,
  gcTime: 0,
  refetchOnWindowFocus: 'always',
 })
}