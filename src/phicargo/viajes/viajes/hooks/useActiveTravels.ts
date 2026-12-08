import { useQuery } from "@tanstack/react-query"
import { getActiveTravels } from "../services/travelService"

export const useActiveTravels = () => {
 return useQuery({
  queryKey: ['active-travel'],
  queryFn: () => getActiveTravels(),
  staleTime: 0,
  gcTime: 0,
  refetchOnWindowFocus: 'always',
 })
}