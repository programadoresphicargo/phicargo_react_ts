import { useQuery } from "@tanstack/react-query"
import { getAccesos } from "../services/accessServices"

export const useAccess = (tipo: string) => {
 return useQuery({
  queryKey: ['accesos', tipo],
  queryFn: () => getAccesos(tipo),
  staleTime: 0,
  gcTime: 0,
  refetchOnWindowFocus: 'always',
 })
}