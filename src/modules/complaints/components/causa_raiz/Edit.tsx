import { LoadingSpinner } from '@/components/ui';
import type { Complaint } from '../../models';
import { SubmitHandler, useFieldArray, useForm } from 'react-hook-form';
import { useGetComplaintCausaRaizQuery } from '../../hooks/queries/useGetComplaintCausaRaizQuery';
import { useUpdateComplaintCausaRaizMutation } from '../../hooks/mutations/useUpdateComplaintCausaRaizMutation';
import { useEffect } from 'react';
import { TextInput, TextareaInput } from '@/components/inputs';
import { Button, Card, CardBody, CardHeader, Divider } from '@heroui/react';

interface CausaRaizForm {
 causa_raiz: {
  descripcion: string;
  porques: string[];
 };
}

interface Props {
 complaint: Complaint;
}

export const EditComplaintCausaRaiz = ({ complaint }: Props) => {
 console.log('HIJO', complaint?.id);

 const { control, handleSubmit, reset } = useForm<CausaRaizForm>({
  defaultValues: {
   causa_raiz: {
    descripcion: '',
    porques: [''],
   },
  },
 });

 const { fields, append, remove } = useFieldArray({
  control: control as any,
  name: 'causa_raiz.porques',
 });

 const {
  getComplaintCausaRaizQuery: { data, isLoading },
 } = useGetComplaintCausaRaizQuery(complaint.id);

 const { updateComplaintCausaRaizMutation } =
  useUpdateComplaintCausaRaizMutation();

 const onSubmit: SubmitHandler<CausaRaizForm> = (formData) => {
  if (updateComplaintCausaRaizMutation.isPending) return;

  updateComplaintCausaRaizMutation.mutate(
   {
    id: complaint.id,
    updatedItem: formData.causa_raiz,
   },
   {
    onSuccess: () => {
    },
   },
  );
 };

 useEffect(() => {
  if (!data) return;

  reset({
   causa_raiz: {
    descripcion: data.descripcion,
    porques: data.porques, // 👈 aquí ya debe ser string[]
   },
  });
 }, [data, reset]);

 const isDisabled = (complaint.status !== "open" && complaint.status !== "in_process") ? true : false;

 return (
  <Card className="shadow-sm border border-default-200">
   <CardHeader className="flex items-center justify-between px-5 py-4">
    <div className="flex items-center gap-3">
     <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary">
      <i className="bi bi-search-heart text-xl"></i>
     </div>

     <div>
      <h3 className="text-sm font-semibold text-foreground">
       Análisis de causa raíz
      </h3>
      <p className="text-xs text-default-500">
       Identificación y análisis del origen del problema
      </p>
     </div>
    </div>

    <Button
     color="success"
     radius="lg"
     size="md"
     className="text-white"
     onPress={() => handleSubmit(onSubmit)()}
     isLoading={updateComplaintCausaRaizMutation.isPending}
    >
     <i className="bi bi-check2-circle text-base"></i>
     Guardar análisis
    </Button>

   </CardHeader>

   <Divider />

   <CardBody className="gap-6 p-5">

    {isLoading && <LoadingSpinner />}

    {/* Descripción */}
    <section className="space-y-3">
     <div>
      <h4 className="text-sm font-semibold text-foreground">
       Descripción de la causa raíz
      </h4>
      <p className="text-xs text-default-500 mt-1">
       Describe el problema o situación que requiere análisis.
      </p>
     </div>

     <TextareaInput
      control={control}
      name="causa_raiz.descripcion"
      label="Descripción"
      rules={{ required: "Campo obligatorio" }}
      variant="faded"
      isDisabled={isDisabled}
     />
    </section>

    <Divider />

    {/* Análisis de los porqués */}
    <section className="space-y-4">

     <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
       <h4 className="text-sm font-semibold text-foreground">
        Metodología de los 5 porqués
       </h4>
       <p className="text-xs text-default-500 mt-1">
        Profundiza progresivamente hasta identificar la causa.
       </p>
      </div>

      <span className="rounded-full bg-default-100 px-3 py-1 text-xs font-medium text-default-600">
       {fields.length} {fields.length === 1 ? 'registro' : 'registros'}
      </span>
     </div>

     {/* Lista de porqués */}
     <div className="space-y-3">

      {fields.map((field, index) => (
       <div
        key={field.id}
        className="group flex items-start gap-3 rounded-xl border border-default-200 bg-content1 p-3 transition-colors hover:border-primary-300"
       >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-sm font-semibold text-primary">
         {index + 1}
        </div>

        <div className="min-w-0 flex-1">
         <TextInput
          control={control}
          name={`causa_raiz.porques.${index}`}
          label={`Por qué ${index + 1}`}
          size="sm"
          rules={{ required: "Campo obligatorio" }}
          isDisabled={isDisabled}
         />
        </div>

        <Button
         isIconOnly
         size="sm"
         variant="light"
         color="danger"
         radius="lg"
         className="mt-1"
         onPress={() => remove(index)}
         isDisabled={isDisabled}
         aria-label={`Eliminar por qué ${index + 1}`}
        >
         <i className="bi bi-trash3 text-base"></i>
        </Button>
       </div>
      ))}

      {fields.length === 0 && (
       <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-default-300 bg-default-50 py-8 text-center">
        <i className="bi bi-diagram-3 text-3xl text-default-400"></i>

        <p className="mt-3 text-sm font-medium text-default-600">
         Sin análisis registrados
        </p>

        <p className="mt-1 text-xs text-default-400">
         Agrega el primer porqué para comenzar.
        </p>
       </div>
      )}

     </div>

     {!isDisabled && (
      <Button
       variant="flat"
       color="primary"
       size="sm"
       radius="lg"
       startContent={<i className="bi bi-plus-lg"></i>}
       onPress={() => append('')}
      >
       Agregar porqué
      </Button>
     )}

    </section>

    {/* Acciones */}
    {!isDisabled && fields.length > 0 && (
     <>
      <Divider />

      <div className="flex justify-end">
       <Button
        color="primary"
        radius="lg"
        size="md"
        className="font-medium"
        onPress={() => handleSubmit(onSubmit)()}
        isLoading={updateComplaintCausaRaizMutation.isPending}
       >
        <i className="bi bi-check2-circle text-base"></i>
        Guardar análisis
       </Button>
      </div>
     </>
    )}

   </CardBody>
  </Card>
 );
};