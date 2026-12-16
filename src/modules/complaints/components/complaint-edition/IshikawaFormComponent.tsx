
import { useFieldArray, useForm } from "react-hook-form";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Textarea,
} from "@heroui/react";
import odooApi from "@/api/odoo-api";
import { useEffect } from "react";
import { TextareaInput } from "@/components/inputs";

export const ishikawaCategories = [
  { key: "mano_obra", label: "Mano de obra", icon: "bi-people" },
  { key: "maquinaria", label: "Maquinaria", icon: "bi-gear" },
  { key: "metodos", label: "Métodos", icon: "bi-list-check" },
  { key: "materiales", label: "Materiales", icon: "bi-box-seam" },
  { key: "medicion", label: "Medición", icon: "bi-rulers" },
  { key: "medio_ambiente", label: "Medio ambiente", icon: "bi-cloud" },
] as const;

export interface IshikawaCause {
  category: string;
  description: string;
}

export interface IshikawaForm {
  problem_effect: string;
  causes: IshikawaCause[];
}

export const IshikawaFormComponent = ({ complaintId }: { complaintId: number }) => {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IshikawaForm>({
    defaultValues: {
      problem_effect: "",
      causes: [],
    },
  });

  const onSubmit = async (data: IshikawaForm) => {
    const response = await odooApi.post(`/complaints/${complaintId}/ishikawa/`, data);
    console.log(response.data);
  }

  const getData = async () => {
    const response = await odooApi.get(`/complaints/${complaintId}/ishikawa/`);
    reset(response.data);
  }

  useEffect(() => {
    getData();
  }, [complaintId]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: "causes",
  });

  const addCause = (category: string) => {
    append({
      category,
      description: "",
    });
  };

  const getCategoryCauses = (category: string) =>
    fields
      .map((field, index) => ({ ...field, index }))
      .filter((item) => item.category === category);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      {/* Problema central */}
      <Card shadow="sm">
        <CardHeader className="flex flex-col items-start gap-1">
          <h3 className="font-semibold text-base">
            Problema o efecto identificado
          </h3>
          <p className="text-xs text-default-500">
            Describe claramente el problema que se busca analizar.
          </p>
        </CardHeader>

        <Divider />

        <CardBody>
          <TextareaInput
            control={control}
            name="problem_effect"
            label="Problema"
            placeholder="Ej. Entrega de mercancía con daños al cliente..."
            variant="bordered"
          />
        </CardBody>
      </Card>

      {/* Categorías Ishikawa */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {ishikawaCategories.map((category) => {
          const categoryCauses = getCategoryCauses(category.key);

          return (
            <Card key={category.key} shadow="sm">
              <CardHeader className="flex items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <i className={`bi ${category.icon} text-primary`} />
                  <h3 className="text-sm font-semibold">
                    {category.label}
                  </h3>
                  <span className="text-xs text-default-400">
                    ({categoryCauses.length})
                  </span>
                </div>

                <Button
                  size="sm"
                  variant="flat"
                  color="primary"
                  onPress={() => addCause(category.key)}
                >
                  <i className="bi bi-plus-lg" />
                  Agregar
                </Button>
              </CardHeader>

              <Divider />

              <CardBody className="gap-3">
                {categoryCauses.length === 0 && (
                  <p className="text-xs text-default-400 text-center py-3">
                    No se han registrado causas.
                  </p>
                )}

                {categoryCauses.map((cause) => (
                  <div
                    key={cause.id}
                    className="rounded-md border border-default-200 p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-start gap-2">
                      <Textarea
                        {...register(
                          `causes.${cause.index}.description`,
                          {
                            required: "Describe la causa",
                          }
                        )}
                        placeholder="Describe la causa..."
                        variant="flat"
                        minRows={2}
                        size="sm"
                      />

                      <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        color="danger"
                        onPress={() => remove(cause.index)}
                      >
                        <i className="bi bi-trash" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardBody>
            </Card>
          );
        })}
      </div>

      {/* Guardar */}
      <div className="flex justify-end">
        <Button
          color="primary"
          type="submit"
          isLoading={isSubmitting}
          onPress={() => handleSubmit(onSubmit)()}
        >
          Guardar análisis
        </Button>
      </div>
    </form>
  );
};
