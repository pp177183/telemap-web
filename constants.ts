import { TelecomSite, SiteStatus } from './types';

export const MOCK_SITES: TelecomSite[] = [
  {
    id: "MAD-001",
    name: "Madrid Centro Hub",
    oldName: "T-Mad-Centro-01",
    type: 'Azotea',
    address: "Gran Vía, 28",
    municipality: "Madrid",
    province: "Madrid",
    cups: "ES0031405544778899AZ",
    status: SiteStatus.ACTIVE,
    notes: "Acceso por portería principal. Llaves en conserjería. Mantenimiento preventivo realizado trimestralmente.",
    powerType: '220V',
    cmcModel: 'Generación 2'
  },
  {
    id: "BCN-023",
    name: "Barcelona Puerto",
    type: 'Torre Macro',
    address: "Moll de Barcelona, s/n",
    municipality: "Barcelona",
    province: "Barcelona",
    cups: "ES0031101234567890CP",
    status: SiteStatus.INACTIVE,
    notes: "Actualmente sin energía eléctrica. Pendiente de renovación de contrato de arrendamiento.",
    powerType: '64V',
    cmcModel: 'Generación 1'
  },
  {
    id: "SEV-104",
    name: "Sevilla Tecnoparque",
    oldName: "Expo-92-Norte",
    type: 'Small Cell',
    address: "Calle Leonardo da Vinci, 4",
    municipality: "Sevilla",
    province: "Sevilla",
    cups: "ES0021009988776655XY",
    status: SiteStatus.ACTIVE,
    notes: "Ubicado en farola municipal. Cobertura para zona universitaria.",
    powerType: '220V',
    cmcModel: 'Generación 2'
  },
  {
    id: "VAL-005",
    name: "Valencia Playa",
    type: 'Torre Macro',
    address: "Carrer de la Reina, 45",
    municipality: "Valencia",
    province: "Valencia",
    cups: "ES0031304567891234RR",
    status: SiteStatus.INACTIVE,
    notes: "Desmantelamiento programado para Q4 2024. Equipos retirados parcialmente.",
    powerType: '64V',
    cmcModel: 'Generación 1'
  },
  {
    id: "BIL-088",
    name: "Bilbao Finanzas",
    oldName: "BBVA-HQ-Indoor",
    type: 'Indoor',
    address: "Gran Vía de Don Diego López de Haro, 15",
    municipality: "Bilbao",
    province: "Vizcaya",
    cups: "ES0022001122334455BB",
    status: SiteStatus.ACTIVE,
    notes: "Sistema DAS interior. Requiere acreditación especial de seguridad para acceder al edificio.",
    powerType: '220V',
    cmcModel: 'Generación 2'
  }
];

export const MOCK_SECONDARY_SITES: TelecomSite[] = [
  {
    id: "SEC-MAD-001-A",
    name: "Repetidor Gran Vía Norte",
    type: 'Repeater',
    address: "Calle del Desengaño, 12",
    municipality: "Madrid",
    province: "Madrid",
    cups: "ES0099887766554433XX",
    status: SiteStatus.ACTIVE,
    notes: "Repetidor de señal vinculado al nodo principal MAD-001.",
    powerType: '220V',
    cmcModel: 'Generación 1'
  },
  {
    id: "SEC-BCN-023-X",
    name: "Microcell Puerto 1",
    type: 'Microcell',
    address: "Moll d'Espanya, 5",
    municipality: "Barcelona",
    province: "Barcelona",
    cups: "",
    status: SiteStatus.INACTIVE,
    notes: "Fuera de servicio temporalmente por obras en el puerto.",
    powerType: '64V',
    cmcModel: 'Generación 1'
  }
];