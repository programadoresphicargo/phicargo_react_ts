import { useQuery } from "@tanstack/react-query"
import { getDescuentos } from "../services/descuentosService"

export const useDescuentos = () => {
 return useQuery({
  queryKey: ['descuentos'],
  queryFn: () => getDescuentos(),
  staleTime: 0,
  gcTime: 0,
  refetchOnWindowFocus: 'always',
 })
}