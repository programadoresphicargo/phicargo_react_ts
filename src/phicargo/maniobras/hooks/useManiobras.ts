import { useQuery } from "@tanstack/react-query";
import { getManiobras, ESTADOS_CON_FECHA } from "../services/maniobrasService";

export const useManiobras = (
 range: [Date, Date] | null,
 estado: string
) => {

 const requiereFecha = ESTADOS_CON_FECHA.includes(estado);
 const dateStart = range?.[0].toISOString().slice(0, 10) ?? undefined;
 const dateEnd = range?.[1].toISOString().slice(0, 10) ?? undefined;

 return useQuery({
  queryKey: ["maniobras", estado, dateStart, dateEnd],
  queryFn: () => getManiobras(dateStart, dateEnd, estado),
  enabled: !requiereFecha || (!!dateStart && !!dateEnd),
  staleTime: 0,
  gcTime: 5 * 60 * 1000,
  refetchOnWindowFocus: true,
 });
};