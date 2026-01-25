// Colores específicos para cada enfermedad
export const COLORES_ENFERMEDADES = {
  colesterol: {
    color: '#FF9500', // Anaranjado
    colorOscuro: '#C75A00',
    colorClaro: '#FFE5CC',
  },
  hipertension: {
    color: '#FF0000', // Rojo
    colorOscuro: '#CC0000',
    colorClaro: '#FFE6E6',
  },
  diabetes: {
    color: '#FFEB3B', // Amarillo
    colorOscuro: '#F9A825',
    colorClaro: '#FFC107', // Más oscuro
  },
  sobrepeso: {
    color: '#00BCD4', // Celeste
    colorOscuro: '#0097A7',
    colorClaro: '#0288D1', // Más oscuro
  },
};

export const obtenerColorEnfermedad = (enfermedadId) => {
  return COLORES_ENFERMEDADES[enfermedadId] || COLORES_ENFERMEDADES.colesterol;
};
