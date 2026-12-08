import { useQuery } from "@tanstack/react-query"
import { getCompletedTravels } from "../services/travelService";

export const useCompletedTravels = (
 range: [Date, Date] | null
) => {
 const dateStart = range?.[0].toISOString().slice(0, 10);
 const dateEnd = range?.[1].toISOString().slice(0, 10);

 return useQuery({
  queryKey: ['completed-travels', dateStart, dateEnd],
  queryFn: () => getCompletedTravels(dateStart!, dateEnd!),
  enabled: !!dateStart && !!dateEnd,
  staleTime: 0,
  gcTime: 0,
  refetchOnWindowFocus: 'always',
 });
};