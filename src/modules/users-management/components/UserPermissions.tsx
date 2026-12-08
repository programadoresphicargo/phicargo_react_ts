import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Tooltip,
} from '@heroui/react';
import { LoadingSpinner, SaveButton } from '@/components/ui';
import { useEffect, useState } from 'react';

import { IconButton } from '@mui/material';
import { Permission } from '../models';
import { PermissionsList } from './PermissionsList';
import { PermissionsSearchBar } from './PermissionsSearchBar';
import { RiCheckboxFill } from 'react-icons/ri';
import { RiCheckboxIndeterminateFill } from 'react-icons/ri';
import type { User } from '../../auth/models';
import { usePermissionsQueries } from '../hooks/usePermissionsQueries';

interface Props {
  user?: User;
}

const UserPermissions = ({ user }: Props) => {
  const {
    permissionsQuery: { data: permissions, isFetching: isFetchingPermissions },
    userPermissionsQuery: {
      data: userPermissions,
      isFetching: isFetchingUserPermissions,
    },
    addUserPermissionsMutation: { mutate: addUserPermissions, isPending },
  } = usePermissionsQueries({ userId: user?.id });

  const [allPermissions, setAllPermissions] = useState<Permission[]>(
    permissions || [],
  );
  const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);

  const togglePermission = (id: number) => {
    setSelectedPermissions((prev) =>
      prev.includes(id) ? prev.filter((perm) => perm !== id) : [...prev, id],
    );
  };

  const selectAll = () =>
    setSelectedPermissions((permissions || []).map((perm) => perm.id));

  const deselectAll = () => setSelectedPermissions([]);

  const onSubmit = () => {
    if (!user || isPending) return;

    addUserPermissions({
      userId: user.id,
      permissionIds: selectedPermissions,
    });
  };

  useEffect(() => {
    if (!userPermissions) return;
    setSelectedPermissions(userPermissions.map((perm) => perm.permissionId));
  }, [userPermissions]);


  return (
    <>

      <Card
        radius="md"
        shadow="none"
        classNames={{
          base: "border border-default-200 bg-content1",
          header: "px-4 py-3 border-b border-default-200",
          body: "p-0",
          footer: "px-4 py-3 border-t border-default-200",
        }}
      >
        <CardHeader>
          <div className="w-full space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-default-900">
                  Administración de permisos
                </h3>
                <p className="text-xs text-default-500 mt-1">
                  Gestiona los accesos asignados al usuario.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Tooltip content="Seleccionar todos">
                  <IconButton
                    aria-label="select-all"
                    size="small"
                    color="primary"
                    onClick={selectAll}
                  >
                    <RiCheckboxFill size={18} />
                  </IconButton>
                </Tooltip>

                <Tooltip content="Deseleccionar todos">
                  <IconButton
                    aria-label="unselect-all"
                    size="small"
                    color="default"
                    onClick={deselectAll}
                  >
                    <RiCheckboxIndeterminateFill size={18} />
                  </IconButton>
                </Tooltip>

                <span className="text-xs text-default-500">
                  Selección
                </span>
              </div>

              <div className="flex-1 min-w-[220px] max-w-sm">
                <PermissionsSearchBar
                  permissions={permissions || []}
                  setAllPermissions={setAllPermissions}
                />
              </div>
            </div>
          </div>
        </CardHeader>

        <CardBody>
          <div className="h-[420px] overflow-y-auto p-3">
            {isFetchingPermissions || isFetchingUserPermissions ? (
              <div className="h-full flex items-center justify-center">
                <LoadingSpinner />
              </div>
            ) : (
              <PermissionsList
                permissionsList={allPermissions}
                selectedPermissions={selectedPermissions}
                togglePermission={togglePermission}
              />
            )}
          </div>
        </CardBody>

        <CardFooter>
          <div className="w-full flex items-center justify-between gap-3">
            <span className="text-xs text-default-500">
              {selectedPermissions.length} permisos seleccionados
            </span>

            <SaveButton
              onPress={onSubmit}
              className="min-w-32 font-medium"
              isLoading={isPending}
              size="sm"
              variant="solid"
            >
              Guardar cambios
            </SaveButton>
          </div>
        </CardFooter>
      </Card>

      {/* <div className="flex justify-center items-center transition-all duration-300 ease-in-out">
        {isFetchingPermissions || isFetchingUserPermissions ? (
          <div className="min-h-[383px]">
            <Spinner />
          </div>
        ) : (
          <PermissionsList
            permissionsList={allPermissions}
            selectedPermissions={selectedPermissions}
            togglePermission={togglePermission}
          />
        )}
      </div> */}

      {/* <div className=" flex justify-end">
        <Button color="primary" onPress={onSubmit}>
          Guardar
        </Button>
      </div> */}
    </>
  );
};

export default UserPermissions;

