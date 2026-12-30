import { useQuery } from "@tanstack/react-query"
import { getVehiculosVisitantes } from "../../services/accessServices"

export const useVehiculosVisitantes = () => {
 return useQuery({
  queryKey: ['vehiculos_visitantes'],
  queryFn: () => getVehiculosVisitantes(),
  staleTime: 0,
  gcTime: 0,
  refetchOnWindowFocus: 'always',
 })
}