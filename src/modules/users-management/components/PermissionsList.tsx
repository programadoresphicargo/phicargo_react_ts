
import type { Permission } from '../models';

interface Props {
  permissionsList: Permission[];
  selectedPermissions: number[];
  togglePermission: (id: number) => void;
}

export const PermissionsList = ({
  permissionsList,
  selectedPermissions,
  togglePermission,
}: Props) => {
  return (
    <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
      {permissionsList?.map((perm) => {
        const isSelected = selectedPermissions.includes(perm.id);

        return (
          <li key={perm.id}>
            <label
              htmlFor={`perm-${perm.id}`}
              className={`
                flex items-start gap-3
                p-3 rounded-lg border
                cursor-pointer transition-colors duration-150
                ${isSelected
                  ? 'border-primary-300 bg-primary-50'
                  : 'border-default-200 bg-content1 hover:bg-default-100'
                }
              `}
            >
              <input
                type="checkbox"
                id={`perm-${perm.id}`}
                checked={isSelected}
                onChange={() => togglePermission(perm.id)}
                className="
                  mt-0.5 h-4 w-4 shrink-0
                  accent-blue-600 cursor-pointer
                "
              />

              <div className="min-w-0 flex flex-col gap-1">
                <span className="text-sm font-semibold text-default-800">
                  {perm.name}
                </span>

                {perm.description && (
                  <span className="text-xs text-default-500 leading-relaxed">
                    {perm.description}
                  </span>
                )}

                <span className="text-[10px] text-default-400">
                  ID: {perm.id}
                </span>
              </div>
            </label>
          </li>
        );
      })}
    </ul>
  );
};
