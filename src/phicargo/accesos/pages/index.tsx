
import React from "react";
import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import IconButton from "@mui/material/IconButton";
import AppsIcon from "@mui/icons-material/Apps";
import DirectionsWalkIcon from "@mui/icons-material/DirectionsWalk";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import FactCheckIcon from "@mui/icons-material/FactCheck";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import ArchiveIcon from "@mui/icons-material/Archive";

import AvatarProfile from "@/components/ui/AvatarProfile";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import { useNavigate } from "react-router-dom";

import TablaAccesos from "./table";
import RegistroVehiculos from "../vehiculos/tabla";
import AccesoCompo from "../context/AccesoCompo";
import logo from "../../../assets/img/phicargo-vertical.png";

type AccessThemeKey = "1" | "2" | "3" | "4" | "5" | "6";

const accessTheme: Record<
    AccessThemeKey,
    {
        gradient: string;
        indicator: string;
    }
> = {
    "1": {
        gradient: "linear-gradient(90deg, #002887 0%, #0059b3 100%)",
        indicator: "#4fc3f7",
    },
    "2": {
        gradient: "linear-gradient(90deg, #002887 0%, #0059b3 100%)",
        indicator: "#4fc3f7",
    },
    "3": {
        gradient: "linear-gradient(90deg, #002887 0%, #0059b3 100%)",
        indicator: "#4fc3f7",
    },
    "4": {
        gradient: "linear-gradient(90deg, #a9000b 0%, #b81f00 100%)",
        indicator: "#ffcc80",
    },
    "5": {
        gradient: "linear-gradient(90deg, #002887 0%, #0059b3 100%)",
        indicator: "#b0bec5",
    },
    "6": {
        gradient: "linear-gradient(90deg, #002887 0%, #0059b3 100%)",
        indicator: "#4fc3f7",
    },
};

const tabs = [
    {
        value: "1",
        label: "PEATONAL",
        icon: <DirectionsWalkIcon />,
    },
    {
        value: "2",
        label: "VEHICULAR",
        icon: <LocalShippingIcon />,
    },
    {
        value: "3",
        label: "MIS ACCESOS",
        icon: <AssignmentIndIcon />,
    },
    {
        value: "4",
        label: "POR AUTORIZAR",
        icon: <FactCheckIcon />,
    },
    {
        value: "5",
        label: "REGISTRO VEHÍCULOS",
        icon: <DirectionsCarIcon />,
    },
    {
        value: "6",
        label: "ARCHIVADOS",
        icon: <ArchiveIcon />,
    },
] as const;

export default function Accesos() {
    const navigate = useNavigate();

    const [value, setValue] =
        React.useState<AccessThemeKey>("1");

    const handleBackClick = () => navigate("/menu");

    const handleChange = (
        _: React.SyntheticEvent,
        newValue: AccessThemeKey
    ) => {
        setValue(newValue);
    };

    const currentTheme = accessTheme[value];

    const tabStyle = {
        minHeight: 44,
        minWidth: "auto",
        px: 1.8,
        py: 1,
        mx: 0.3,
        borderRadius: "10px",
        color: "rgba(255,255,255,0.72)",
        fontFamily: "Inter",
        fontSize: "0.70rem",
        fontWeight: 600,
        letterSpacing: "0.35px",
        transition: "all 0.25s ease",

        "& .MuiTab-iconWrapper": {
            marginRight: "7px",
            marginBottom: "0 !important",
            fontSize: "19px",
        },

        "&.Mui-selected": {
            color: "#224597",
            backgroundColor: "#ffffff",
            fontWeight: 700,
            borderRadius: "14px",
            boxShadow: "0 3px 12px rgba(0,0,0,0.12)",
        },

        "&:hover": {
            color: "#ffffff",
            backgroundColor: "rgba(255,255,255,0.12)",
        },

        "&.Mui-selected:hover": {
            color: "#224597",
            backgroundColor: "#ffffff",
        },
    };

    return (
        <Box sx={{ width: "100%" }}>
            <TabContext value={value}>
                {/* HEADER */}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 2,
                        px: 2,
                        py: 1,
                        color: "white",
                        backgroundImage: currentTheme.gradient,
                        transition: "background-image 0.3s ease",
                        minHeight: 72,

                        "@media (max-width: 900px)": {
                            flexWrap: "wrap",
                        },
                    }}
                >
                    {/* LOGO */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            flexShrink: 0,
                        }}
                    >
                        <IconButton
                            color="inherit"
                            onClick={handleBackClick}
                            sx={{
                                mr: 1,
                                borderRadius: "10px",
                                "&:hover": {
                                    backgroundColor:
                                        "rgba(255,255,255,0.15)",
                                },
                            }}
                        >
                            <AppsIcon />
                        </IconButton>

                        <img
                            src={logo}
                            alt="Logo Phicargo"
                            style={{
                                width: "135px",
                                height: "48px",
                                objectFit: "contain",
                                filter: "brightness(0) invert(1)",
                            }}
                        />
                    </Box>

                    {/* TABS */}
                    <Box
                        sx={{
                            flex: 1,
                            minWidth: 0,
                            display: "flex",
                            justifyContent: "center",
                        }}
                    >
                        <TabList
                            onChange={handleChange}
                            variant="scrollable"
                            scrollButtons="auto"
                            allowScrollButtonsMobile
                            sx={{
                                minHeight: 50,
                                maxWidth: "100%",

                                "& .MuiTabs-indicator": {
                                    display: "none",
                                },

                                "& .MuiTabs-flexContainer": {
                                    alignItems: "center",
                                },

                                "& .MuiTabs-scrollButtons": {
                                    color: "#ffffff",
                                    opacity: 0.8,
                                    "&.Mui-disabled": {
                                        opacity: 0.2,
                                    },
                                },
                            }}
                        >
                            {tabs.map((tab) => (
                                <Tab
                                    key={tab.value}
                                    value={tab.value}
                                    label={tab.label}
                                    icon={tab.icon}
                                    iconPosition="start"
                                    sx={tabStyle}
                                />
                            ))}
                        </TabList>
                    </Box>

                    {/* AVATAR */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            flexShrink: 0,
                        }}
                    >
                        <AvatarProfile />
                    </Box>
                </Box>

                {/* PANELES */}
                <TabPanel value="1" sx={{ p: 0 }}>
                    <TablaAccesos
                        tipo="peatonal"
                        title="Acceso Peatonal"
                        background={currentTheme.gradient}
                        icon={<DirectionsWalkIcon />}
                    />
                </TabPanel>

                <TabPanel value="2" sx={{ p: 0 }}>
                    <TablaAccesos
                        tipo="vehicular"
                        title="Acceso Vehicular"
                        background={currentTheme.gradient}
                        icon={<LocalShippingIcon />}
                    />
                </TabPanel>

                <TabPanel value="3" sx={{ p: 0 }}>
                    <TablaAccesos
                        tipo="user"
                        title="Mis accesos"
                        background={currentTheme.gradient}
                        icon={<AssignmentIndIcon />}
                    />
                </TabPanel>

                <TabPanel value="4" sx={{ p: 0 }}>
                    <TablaAccesos
                        tipo="autorizacion"
                        title="Pendientes de autorización"
                        background={currentTheme.gradient}
                        icon={<FactCheckIcon />}
                    />
                </TabPanel>

                <AccesoCompo>
                    <TabPanel value="5" sx={{ p: 0 }}>
                        <RegistroVehiculos
                            onClose={() => console.log()}
                        />
                    </TabPanel>
                </AccesoCompo>

                <TabPanel value="6" sx={{ p: 0 }}>
                    <TablaAccesos
                        tipo="archivado"
                        title="Accesos archivados"
                        background={currentTheme.gradient}
                        icon={<ArchiveIcon />}
                    />
                </TabPanel>
            </TabContext>
        </Box>
    );
}
