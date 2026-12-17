
import { Control, useFieldArray } from "react-hook-form";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
} from "@heroui/react";
import { TextareaInput } from "@/components/inputs";
import { Complaint, ComplaintForm } from "../../models";

type IshikawaCategory = typeof ishikawaCategories[number]["key"];

export const ishikawaCategories = [
  { key: "mano_obra", label: "Mano de obra", icon: "bi-people" },
  { key: "maquinaria", label: "Maquinaria", icon: "bi-gear" },
  { key: "metodos", label: "Métodos", icon: "bi-list-check" },
  { key: "materiales", label: "Materiales", icon: "bi-box-seam" },
  { key: "medicion", label: "Medición", icon: "bi-rulers" },
  { key: "medio_ambiente", label: "Medio ambiente", icon: "bi-cloud" },
] as const;

interface Props {
  control: Control<ComplaintForm>;
  complaint: Complaint;
}

export const IshikawaFormComponent = ({ control, complaint }: Props) => {

  const isDisabled = (complaint.status !== "open" && complaint.status !== "in_process") ? true : false;

  const { fields, append, remove } = useFieldArray<
    ComplaintForm,
    "ishikawa.causes"
  >({
    control,
    name: "ishikawa.causes",
  });

  const addCause = (category: IshikawaCategory) => {
    append({
      category,
      description: "",
    });
  };

  const getCategoryCauses = (category: IshikawaCategory) =>
    fields
      .map((field, index) => ({
        ...field,
        index,
      }))
      .filter((item) => item.category === category);

  return (
    <>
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
            isDisabled={isDisabled}
            name="ishikawa.problem_effect"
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
                  isDisabled={isDisabled}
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
                      <TextareaInput
                        control={control}
                        name={`ishikawa.causes.${cause.index}.description`}
                        label="Descripcion"
                        isDisabled={isDisabled}
                        placeholder="Describe la causa..." />

                      <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        color="danger"
                        onPress={() => remove(cause.index)}
                        isDisabled={isDisabled}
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
    </>
  );
};
