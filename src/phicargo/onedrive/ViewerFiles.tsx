
import { useEffect, useState } from "react";
import { Progress } from "@heroui/react";
import {
    Image as ImageIcon,
    X,
    ChevronLeft,
    ChevronRight,
    ZoomIn,
    FileImage,
    FileText,
    FileSpreadsheet,
    FileArchive,
    FileVideo,
    FileAudio,
    File as FileIcon,
    ExternalLink,
    Download,
} from "lucide-react";
import odooApi from "@/api/odoo-api";

type Archive = {
    id_onedrive: string;
    filename?: string;
};

type ViewerFile = {
    url: string;
    name: string;
    kind: "image" | "pdf" | "video" | "audio" | "other";
    extension: string;
};

const getFileKind = (filename: string): ViewerFile["kind"] => {
    const extension = filename.split(".").pop()?.toLowerCase() ?? "";

    if (["jpg", "jpeg", "png", "gif", "webp", "bmp", "svg"].includes(extension)) {
        return "image";
    }

    if (extension === "pdf") return "pdf";

    if (["mp4", "webm", "ogg", "mov"].includes(extension)) {
        return "video";
    }

    if (["mp3", "wav", "m4a", "aac", "oga"].includes(extension)) {
        return "audio";
    }

    return "other";
};

const getFileIcon = (file: ViewerFile) => {
    switch (file.kind) {
        case "image":
            return <FileImage size={22} />;
        case "pdf":
            return <FileText size={22} />;
        case "video":
            return <FileVideo size={22} />;
        case "audio":
            return <FileAudio size={22} />;
        default:
            if (["xlsx", "xls", "csv"].includes(file.extension)) {
                return <FileSpreadsheet size={22} />;
            }

            if (["zip", "rar", "7z"].includes(file.extension)) {
                return <FileArchive size={22} />;
            }

            return <FileIcon size={22} />;
    }
};

const ViewerFiles = ({ id, table }: { id: number; table: string }) => {
    const [files, setFiles] = useState<ViewerFile[]>([]);
    const [isLoading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [previewIndex, setPreviewIndex] = useState<number | null>(null);
    const [reload, setReload] = useState(0);

    useEffect(() => {
        if (!id) {
            setFiles([]);
            setPreviewIndex(null);
            return;
        }

        let isCancelled = false;

        const fetchAllFiles = async () => {
            setLoading(true);
            setError(false);
            setFiles([]);
            setPreviewIndex(null);

            try {
                const { data: archivos } = await odooApi.get<Archive[]>(
                    `/archivos/${table}/${id}`
                );

                const results = await Promise.all(
                    archivos.map(async (archivo, index) => {
                        try {
                            const { data: downloadUrl } = await odooApi.get<string>(
                                `/onedrive/download_link/${archivo.id_onedrive}`
                            );

                            if (!downloadUrl) return null;

                            const name = archivo.filename || `Evidencia ${index + 1}`;
                            const extension = name.includes(".")
                                ? name.split(".").pop()!.toLowerCase()
                                : "";

                            return {
                                url: downloadUrl,
                                name,
                                extension,
                                kind: getFileKind(name),
                            } satisfies ViewerFile;

                        } catch (err) {
                            console.error(
                                `Error al obtener archivo ${index + 1}:`,
                                err
                            );
                            return null;
                        }
                    })
                );

                if (!isCancelled) {
                    setFiles(
                        results.filter(
                            (file): file is ViewerFile => file !== null
                        )
                    );
                }

            } catch (err) {
                console.error("Error al cargar archivos:", err);

                if (!isCancelled) setError(true);

            } finally {
                if (!isCancelled) setLoading(false);
            }
        };

        fetchAllFiles();

        return () => {
            isCancelled = true;
        };
    }, [id, table, reload]);

    const closePreview = () => setPreviewIndex(null);

    const previousFile = () => {
        setPreviewIndex(current =>
            current === null
                ? null
                : (current - 1 + files.length) % files.length
        );
    };

    const nextFile = () => {
        setPreviewIndex(current =>
            current === null
                ? null
                : (current + 1) % files.length
        );
    };

    const selectedFile =
        previewIndex !== null ? files[previewIndex] : null;

    return (
        <section className="w-full space-y-4">

            {/* Encabezado */}
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary-50 text-primary">
                        <FileIcon size={20} />
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-default-800">
                            Archivos adjuntos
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
                <div className="rounded-xl border border-default-200 p-4">
                    <p className="mb-3 text-xs text-default-500">
                        Cargando archivos...
                    </p>
                    <Progress
                        isIndeterminate
                        aria-label="Cargando archivos"
                        size="sm"
                    />
                </div>
            )}

            {/* Error */}
            {!isLoading && error && (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-danger-200 bg-danger-50 p-8 text-center">
                    <FileIcon size={30} className="text-danger-400" />
                    <p className="text-sm font-semibold text-danger-700">
                        No fue posible cargar los archivos
                    </p>
                    <button
                        type="button"
                        onClick={() => setReload(value => value + 1)}
                        className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-medium text-default-700"
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {/* Sin archivos */}
            {!isLoading && !error && files.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-default-300 bg-default-50 px-4 py-12 text-center">
                    <FileIcon size={30} className="mb-3 text-default-400" />
                    <p className="text-sm font-medium text-default-600">
                        Sin archivos disponibles
                    </p>
                    <p className="mt-1 text-xs text-default-400">
                        No se han adjuntado archivos a este registro.
                    </p>
                </div>
            )}

            {/* Galería de archivos */}
            {!isLoading && !error && files.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {files.map((file, index) => (
                        <button
                            key={`${file.url}-${index}`}
                            type="button"
                            onClick={() => setPreviewIndex(index)}
                            className="group overflow-hidden rounded-xl border border-default-200 bg-white text-left transition-all hover:-translate-y-1 hover:border-primary-300 hover:shadow-lg"
                        >
                            <div className="flex aspect-[4/3] items-center justify-center bg-default-100 text-default-400 transition-colors group-hover:bg-primary-50 group-hover:text-primary">
                                {file.kind === "image" ? (
                                    <img
                                        src={file.url}
                                        alt={file.name}
                                        loading="lazy"
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center gap-2">
                                        {getFileIcon(file)}
                                        <span className="text-xs font-semibold uppercase">
                                            {file.extension || "Archivo"}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-2 px-3 py-2.5">
                                {getFileIcon(file)}
                                <span className="truncate text-xs font-medium text-default-600">
                                    {file.name}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {/* Visor */}
            {selectedFile && (
                <div
                    className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
                    onClick={closePreview}
                >
                    {/* Cerrar */}
                    <button
                        type="button"
                        onClick={closePreview}
                        aria-label="Cerrar visor"
                        className="absolute right-5 top-5 z-20 flex size-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                    >
                        <X size={22} />
                    </button>

                    {/* Contador */}
                    <div className="absolute left-5 top-5 z-20 text-sm font-medium text-white/80">
                        {previewIndex! + 1} / {files.length}
                    </div>

                    {/* Abrir archivo original */}
                    <a
                        href={selectedFile.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="absolute right-20 top-5 z-20 flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs text-white hover:bg-white/20"
                    >
                        <ExternalLink size={16} />
                        Abrir original
                    </a>

                    {/* Contenido */}
                    <div
                        className="flex h-full w-full items-center justify-center pt-10"
                        onClick={e => e.stopPropagation()}
                    >
                        {selectedFile.kind === "image" && (
                            <img
                                src={selectedFile.url}
                                alt={selectedFile.name}
                                className="max-h-[85vh] max-w-[85vw] rounded-lg object-contain shadow-2xl"
                            />
                        )}

                        {selectedFile.kind === "pdf" && (
                            <iframe
                                src={selectedFile.url}
                                title={selectedFile.name}
                                className="h-[85vh] w-[90vw] rounded-lg bg-white"
                            />
                        )}

                        {selectedFile.kind === "video" && (
                            <video
                                src={selectedFile.url}
                                controls
                                className="max-h-[85vh] max-w-[85vw]"
                            />
                        )}

                        {selectedFile.kind === "audio" && (
                            <div className="w-full max-w-lg rounded-xl bg-white p-8">
                                <div className="mb-5 flex justify-center text-default-400">
                                    <FileAudio size={48} />
                                </div>
                                <p className="mb-5 text-center text-sm font-medium">
                                    {selectedFile.name}
                                </p>
                                <audio
                                    src={selectedFile.url}
                                    controls
                                    className="w-full"
                                />
                            </div>
                        )}

                        {selectedFile.kind === "other" && (
                            <div className="flex max-w-md flex-col items-center gap-4 rounded-xl bg-white p-8 text-center">
                                <div className="text-default-400">
                                    {getFileIcon(selectedFile)}
                                </div>
                                <p className="text-sm font-semibold text-default-800">
                                    {selectedFile.name}
                                </p>
                                <p className="text-xs text-default-500">
                                    Este formato no tiene vista previa integrada.
                                    Puedes abrirlo o descargarlo.
                                </p>
                                <a
                                    href={selectedFile.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white"
                                >
                                    <Download size={16} />
                                    Abrir archivo
                                </a>
                            </div>
                        )}
                    </div>

                    {/* Navegación */}
                    {files.length > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={e => {
                                    e.stopPropagation();
                                    previousFile();
                                }}
                                aria-label="Archivo anterior"
                                className="absolute left-3 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-6"
                            >
                                <ChevronLeft size={26} />
                            </button>

                            <button
                                type="button"
                                onClick={e => {
                                    e.stopPropagation();
                                    nextFile();
                                }}
                                aria-label="Archivo siguiente"
                                className="absolute right-3 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-6"
                            >
                                <ChevronRight size={26} />
                            </button>
                        </>
                    )}
                </div>
            )}
        </section>
    );
};

export default ViewerFiles;
