import { useQuery } from "@tanstack/react-query"
import { getEmpresasVisitantes } from "../../services/accessServices"

export const useEmpresasVisitantes = () => {
 return useQuery({
  queryKey: ['empresas_visitantes'],
  queryFn: () => getEmpresasVisitantes(),
  staleTime: 0,
  gcTime: 0,
  refetchOnWindowFocus: 'always',
 })
}