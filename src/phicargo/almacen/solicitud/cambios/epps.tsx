
import {
  Avatar,
  Box,
  Chip,
  Divider,
  Stack,
  Typography,
} from '@mui/material';

import dayjs from 'dayjs';
import 'dayjs/locale/es';
import {
  History,
  ArrowForward,
  EditOutlined,
} from '@mui/icons-material';

export type Mail = {
  create_date: string;
  usuario: string;
  body: string;
  field_desc: string;
  old_value_char: string;
  new_value_char: string;
};

type HistorialCambiosProps = {
  data: Mail[];
};

const FONT = 'Inter, sans-serif';

const formatValue = (value?: string | null) =>
  value?.trim() || '—';

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

const HistorialCambios = ({ data }: HistorialCambiosProps) => {
  if (!data?.length) {
    return (
      <Box
        sx={{
          py: 5,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1,
          bgcolor: '#F8FAFC',
          border: '1px dashed #CBD5E1',
          borderRadius: 2,
          fontFamily: FONT,
        }}
      >
        <History sx={{ fontSize: 30, color: '#94A3B8' }} />

        <Typography sx={{ fontFamily: FONT, fontSize: '0.85rem', fontWeight: 700 }}>
          Sin movimientos registrados
        </Typography>

        <Typography sx={{ fontFamily: FONT, fontSize: '0.75rem', color: '#64748B' }}>
          Los cambios aparecerán en esta sección.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ fontFamily: FONT }}>
      {/* Registros */}
      <Stack spacing={1.2}>
        {data.map((item, index) => (
          <Stack
            key={`${item.create_date}-${item.usuario}-${index}`}
            direction="row"
            spacing={1}
            alignItems="stretch"
          >
            {/* Avatar y línea */}
            <Stack alignItems="center" sx={{ width: 30, flexShrink: 0 }}>
              <Avatar
                sx={{
                  width: 29,
                  height: 29,
                  bgcolor: '#EAF1FF',
                  color: '#2457A6',
                  fontFamily: FONT,
                  fontSize: '0.65rem',
                  fontWeight: 700,
                }}
              >
                {getInitials(item.usuario || 'Usuario')}
              </Avatar>

              {index !== data.length - 1 && (
                <Box
                  sx={{
                    width: '1px',
                    flex: 1,
                    minHeight: 12,
                    bgcolor: '#E2E8F0',
                    mt: 0.5,
                  }}
                />
              )}
            </Stack>

            {/* Tarjeta */}
            <Box
              sx={{
                flex: 1,
                minWidth: 0,
                p: 1.4,
                border: '1px solid #E2E8F0',
                borderRadius: 2,
                bgcolor: '#FFFFFF',
                fontFamily: FONT,
                transition: 'border-color 0.2s, box-shadow 0.2s',
                '&:hover': {
                  borderColor: '#B8C9E8',
                  boxShadow: '0 2px 8px rgba(15,23,42,0.04)',
                },
              }}
            >
              {/* Usuario y fecha */}
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                flexWrap="wrap"
                gap={0.5}
              >
                <Typography
                  sx={{
                    fontFamily: FONT,
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: '#1E293B',
                  }}
                >
                  {item.usuario || 'Usuario desconocido'}
                </Typography>

                <Typography
                  sx={{
                    fontFamily: FONT,
                    fontSize: '0.68rem',
                    color: '#64748B',
                  }}
                >
                  {dayjs(item.create_date).isValid()
                    ? dayjs(item.create_date).format('DD MMM YYYY · HH:mm')
                    : 'Fecha no disponible'}
                </Typography>
              </Stack>

              {/* Descripción */}
              {item.body && (
                <Typography
                  sx={{
                    fontFamily: FONT,
                    fontSize: '0.74rem',
                    color: '#475569',
                    mt: 0.5,
                    lineHeight: 1.45,
                    overflowWrap: 'anywhere',
                  }}
                >
                  {item.body}
                </Typography>
              )}

              {/* Campo modificado */}
              <Box
                sx={{
                  mt: 1,
                  p: 1,
                  bgcolor: '#F8FAFC',
                  borderRadius: 1.5,
                }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={0.6}
                  mb={0.8}
                >
                  <EditOutlined sx={{ fontSize: 14, color: '#64748B' }} />

                  <Typography
                    sx={{
                      fontFamily: FONT,
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: '#475569',
                    }}
                  >
                    {item.field_desc || 'Campo modificado'}
                  </Typography>
                </Stack>

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  alignItems="center"
                  spacing={0.8}
                >
                  {/* Valor anterior */}
                  <Box
                    sx={{
                      flex: 1,
                      minWidth: 0,
                      width: '100%',
                      px: 1,
                      py: 0.7,
                      border: '1px solid #FECACA',
                      bgcolor: '#FFF7F7',
                      borderRadius: 1,
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONT,
                        fontSize: '0.61rem',
                        fontWeight: 700,
                        color: '#B45353',
                        mb: 0.2,
                      }}
                    >
                      ANTERIOR
                    </Typography>

                    <Typography
                      sx={{
                        fontFamily: FONT,
                        fontSize: '0.73rem',
                        fontWeight: 600,
                        color: '#991B1B',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {formatValue(item.old_value_char)}
                    </Typography>
                  </Box>

                  <ArrowForward
                    sx={{
                      fontSize: 16,
                      color: '#94A3B8',
                      transform: {
                        xs: 'rotate(90deg)',
                        sm: 'none',
                      },
                      flexShrink: 0,
                    }}
                  />

                  {/* Valor nuevo */}
                  <Box
                    sx={{
                      flex: 1,
                      minWidth: 0,
                      width: '100%',
                      px: 1,
                      py: 0.7,
                      border: '1px solid #BBF7D0',
                      bgcolor: '#F2FCF5',
                      borderRadius: 1,
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONT,
                        fontSize: '0.61rem',
                        fontWeight: 700,
                        color: '#15803D',
                        mb: 0.2,
                      }}
                    >
                      NUEVO
                    </Typography>

                    <Typography
                      sx={{
                        fontFamily: FONT,
                        fontSize: '0.73rem',
                        fontWeight: 600,
                        color: '#166534',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {formatValue(item.new_value_char)}
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            </Box>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
};

export default HistorialCambios;
