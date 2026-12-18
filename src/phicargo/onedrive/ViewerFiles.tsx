
import { useEffect, useState } from "react";
import { Progress } from "@heroui/react";
import {
    Image as ImageIcon,
    X,
    ChevronLeft,
    ChevronRight,
    ZoomIn,
    FileImage,
    RefreshCw
} from "lucide-react";
import odooApi from "@/api/odoo-api";

type Archive = {
    id_onedrive: string;
};

type ViewerFile = {
    url: string;
    name: string;
};

const ViewerFiles = ({ id, table }: { id: number; table: string }) => {
    const [files, setFiles] = useState<ViewerFile[]>([]);
    const [isLoading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [previewIndex, setPreviewIndex] = useState<number | null>(null);

    useEffect(() => {
        if (!id) {
            setFiles([]);
            setPreviewIndex(null);
            return;
        }

        let isCancelled = false;
        const createdUrls: string[] = [];

        const fetchAllBlobs = async () => {
            setLoading(true);
            setError(false);
            setFiles([]);
            setPreviewIndex(null);

            try {
                const { data: archivos } = await odooApi.get<Archive[]>(
                    `/archivos/${table}/${id}`
                );

                const listaIds = archivos
                    .map(item => item.id_onedrive)
                    .filter(Boolean);

                const results = await Promise.all(
                    listaIds.map(async (id_onedrive, index) => {
                        try {
                            const { data: downloadUrl } = await odooApi.get<string>(
                                `/onedrive/download_link/${id_onedrive}`
                            );

                            const response = await fetch(downloadUrl);

                            if (!response.ok) {
                                throw new Error("No se pudo descargar el archivo");
                            }

                            const blob = await response.blob();

                            if (!blob.type.startsWith("image/")) {
                                return null;
                            }

                            const url = URL.createObjectURL(blob);
                            createdUrls.push(url);

                            return {
                                url,
                                name: `Evidencia ${index + 1}`
                            };
                        } catch (err) {
                            console.error(
                                `Error al descargar evidencia ${index + 1}:`,
                                err
                            );
                            return null;
                        }
                    })
                );

                if (!isCancelled) {
                    setFiles(results.filter(
                        (file): file is ViewerFile => file !== null
                    ));
                }
            } catch (err) {
                console.error("Error al cargar archivos:", err);

                if (!isCancelled) {
                    setError(true);
                }
            } finally {
                if (!isCancelled) {
                    setLoading(false);
                }
            }
        };

        fetchAllBlobs();

        return () => {
            isCancelled = true;
            createdUrls.forEach(url => URL.revokeObjectURL(url));
        };
    }, [id, table]);

    const closePreview = () => setPreviewIndex(null);

    const previousImage = () => {
        setPreviewIndex(current =>
            current === null
                ? null
                : (current - 1 + files.length) % files.length
        );
    };

    const nextImage = () => {
        setPreviewIndex(current =>
            current === null
                ? null
                : (current + 1) % files.length
        );
    };

    return (
        <section className="w-full space-y-4">

            {/* Encabezado */}
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary-50 text-primary">
                        <ImageIcon size={20} />
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-default-800">
                            Evidencias adjuntas
                        </h3>
                        <p className="text-xs text-default-400">
                            Archivos relacionados con este registro
                        </p>
                    </div>
                </div>

                {!isLoading && files.length > 0 && (
                    <span className="rounded-full bg-default-100 px-3 py-1 text-xs font-medium text-default-600">
                        {files.length} {files.length === 1 ? "archivo" : "archivos"}
                    </span>
                )}
            </div>

            {/* Cargando */}
            {isLoading && (
                <div className="space-y-3 rounded-xl border border-default-200 p-4">
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-default-500">
                            Cargando evidencias...
                        </span>
                    </div>
                    <Progress
                        isIndeterminate
                        aria-label="Cargando evidencias"
                        size="sm"
                    />
                </div>
            )}

            {/* Error */}
            {!isLoading && error && (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-danger-200 bg-danger-50 p-8 text-center">
                    <ImageIcon size={30} className="text-danger-400" />

                    <div>
                        <p className="text-sm font-semibold text-danger-700">
                            No fue posible cargar las evidencias
                        </p>
                        <p className="mt-1 text-xs text-danger-500">
                            Ocurrió un problema al consultar los archivos.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setFiles([]);
                            setError(false);
                            setLoading(true);
                            // El efecto se ejecuta nuevamente al cambiar el registro.
                            // Para reintentar el mismo registro, conviene usar un estado
                            // de recarga como se muestra en la siguiente observación.
                        }}
                        className="hidden"
                    >
                        <RefreshCw size={14} />
                    </button>
                </div>
            )}

            {/* Sin archivos */}
            {!isLoading && !error && files.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-default-300 bg-default-50 px-4 py-12 text-center">
                    <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-default-100">
                        <FileImage
                            size={25}
                            className="text-default-400"
                        />
                    </div>

                    <p className="text-sm font-medium text-default-600">
                        Sin evidencias disponibles
                    </p>

                    <p className="mt-1 text-xs text-default-400">
                        No se han adjuntado archivos a este registro.
                    </p>
                </div>
            )}

            {/* Galería */}
            {!isLoading && files.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {files.map((file, index) => (
                        <button
                            key={file.url}
                            type="button"
                            onClick={() => setPreviewIndex(index)}
                            className="group relative overflow-hidden rounded-xl border border-default-200 bg-white text-left transition-all duration-200 hover:-translate-y-1 hover:border-primary-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                            <div className="relative aspect-[4/3] overflow-hidden bg-default-100">
                                <img
                                    src={file.url}
                                    alt={file.name}
                                    loading="lazy"
                                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />

                                <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/30">
                                    <ZoomIn
                                        size={28}
                                        className="scale-75 text-white opacity-0 transition-all group-hover:scale-100 group-hover:opacity-100"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-2 px-3 py-2.5">
                                <FileImage
                                    size={15}
                                    className="shrink-0 text-default-400"
                                />
                                <span className="truncate text-xs font-medium text-default-600">
                                    {file.name}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {/* Vista ampliada */}
            {previewIndex !== null && files[previewIndex] && (
                <div
                    className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
                    onClick={closePreview}
                >
                    {/* Cerrar */}
                    <button
                        type="button"
                        onClick={closePreview}
                        aria-label="Cerrar vista previa"
                        className="absolute right-5 top-5 z-10 flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                    >
                        <X size={22} />
                    </button>

                    {/* Contador */}
                    <div className="absolute left-5 top-5 text-sm font-medium text-white/80">
                        {previewIndex + 1} / {files.length}
                    </div>

                    {/* Anterior */}
                    {files.length > 1 && (
                        <button
                            type="button"
                            onClick={e => {
                                e.stopPropagation();
                                previousImage();
                            }}
                            aria-label="Imagen anterior"
                            className="absolute left-3 z-10 flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-6"
                        >
                            <ChevronLeft size={26} />
                        </button>
                    )}

                    {/* Imagen */}
                    <img
                        key={files[previewIndex].url}
                        src={files[previewIndex].url}
                        alt={files[previewIndex].name}
                        onClick={e => e.stopPropagation()}
                        className="max-h-[85vh] max-w-[85vw] rounded-lg object-contain shadow-2xl"
                    />

                    {/* Siguiente */}
                    {files.length > 1 && (
                        <button
                            type="button"
                            onClick={e => {
                                e.stopPropagation();
                                nextImage();
                            }}
                            aria-label="Imagen siguiente"
                            className="absolute right-3 z-10 flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6"
                        >
                            <ChevronRight size={26} />
                        </button>
                    )}
                </div>
            )}
        </section>
    );
};

export default ViewerFiles;
