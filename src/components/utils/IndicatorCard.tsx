import { IoMdInformationCircle } from 'react-icons/io';
import { ReactNode } from 'react';

type ClassNames = {
  title?: string;
  content?: string;
};

interface Props {
  title: string;
  alert?: boolean;
  content: string | number | ReactNode;
  isLoading?: boolean;

  classNames?: ClassNames;

  startContent?: string | number | ReactNode;

  infoButton?: boolean;
  infoButtonIcon?: ReactNode;
  onInfoClick?: () => void;
}

/**
 * Custom card para indicadores
 */

export const IndicatorCard = (props: Props) => {
  return (
    <div className="relative flex-1 min-w-0 rounded-md bg-gray-200/10 backdrop-blur-sm px-3 py-1.5 shadow-sm transition-all duration-200 hover:bg-gray-200/20">
      {props.startContent && (
        <div className="absolute top-1 left-2">
          {props.startContent}
        </div>
      )}

      <div className="flex items-center justify-center gap-1">
        <p
          className={
            props.classNames?.title ||
            'text-gray-300 text-[10px] font-semibold uppercase tracking-wide m-0 truncate'
          }
        >
          {props.title}
        </p>

        {props.infoButton && (
          <button
            onClick={props.onInfoClick}
            className="text-emerald-400 hover:text-emerald-300"
          >
            {props.infoButtonIcon || (
              <IoMdInformationCircle className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>

      {props.isLoading ? (
        <div className="animate-pulse bg-gray-200/20 h-5 w-10 mx-auto rounded" />
      ) : (
        <p
          className={
            props.classNames?.content ||
            'text-emerald-400 text-center font-bold text-base leading-5 m-0'
          }
        >
          {props.content}
        </p>
      )}
    </div>
  );
};

