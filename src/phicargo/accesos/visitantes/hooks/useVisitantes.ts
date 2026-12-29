import { useQuery } from "@tanstack/react-query"
import { getVisitantes } from "../../services/accessServices"

export const useVisitantes = (id_empresa: number) => {
 return useQuery({
  queryKey: ['visitantes', id_empresa],
  queryFn: () => getVisitantes(id_empresa),
  staleTime: 0,
  gcTime: 0,
  refetchOnWindowFocus: 'always',
 })
}