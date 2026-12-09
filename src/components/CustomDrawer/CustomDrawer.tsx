
import React from 'react';
import {
    createDrawerNavigator,
    DrawerContentScrollView,
    DrawerItemList,
    DrawerContentComponentProps,
} from '@react-navigation/drawer';

import { Home } from '@/screens';
import { Settings } from '@/screens';
import { DrawerParamList } from '@/navigation/types';
const Drawer = createDrawerNavigator<DrawerParamList>();

// Custom Drawer Content
const CustomDrawerContent: React.FC<
    DrawerContentComponentProps
> = props => {
    return (
        <DrawerContentScrollView {...props}>
            <DrawerItemList {...props} />
        </DrawerContentScrollView>
    );
};

// Drawer Navigator
const CustomDrawer: React.FC = () => {
    return (
        <Drawer.Navigator
            drawerContent={props => (
                <CustomDrawerContent {...props} />
            )}>
            <Drawer.Screen
                name="Home"
                component={Home}
                options={{
                    headerShown: false,
                    title: 'Home',
                }}
            />

            <Drawer.Screen
                name="Settings"
                component={Settings}
                options={{
                    headerShown: false,
                    title: 'Settings',
                }}
            />
        </Drawer.Navigator>
    );
};

export default CustomDrawer;
