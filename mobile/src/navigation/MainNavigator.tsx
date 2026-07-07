import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DashboardScreen } from '@/screens/audits/DashboardScreen';
import { AuditListScreen } from '@/screens/audits/AuditListScreen';
import { AuditDetailScreen } from '@/screens/audits/AuditDetailScreen';
import { MeetingScreen } from '@/screens/audits/MeetingScreen';
import { FindingListScreen } from '@/screens/findings/FindingListScreen';
import { FindingDetailScreen } from '@/screens/findings/FindingDetailScreen';
import { CreateFindingScreen } from '@/screens/findings/CreateFindingScreen';
import { NcrListScreen } from '@/screens/ncrs/NcrListScreen';
import { NcrDetailScreen } from '@/screens/ncrs/NcrDetailScreen';
import { DocumentListScreen } from '@/screens/documents/DocumentListScreen';
import { DocumentDetailScreen } from '@/screens/documents/DocumentDetailScreen';
import { AssetListScreen } from '@/screens/assets/AssetListScreen';
import { AssetDetailScreen } from '@/screens/assets/AssetDetailScreen';
import { ScanScreen } from '@/screens/assets/ScanScreen';
import { SignatureCaptureScreen } from '@/screens/signature/SignatureCaptureScreen';
import { SignatureListScreen } from '@/screens/signature/SignatureListScreen';
import { ProfileScreen } from '@/screens/auth/ProfileScreen';
import type {
  MainTabParamList, DashboardStackParamList, AuditStackParamList,
} from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const DashStack = createNativeStackNavigator<DashboardStackParamList>();
const AuditStack = createNativeStackNavigator<AuditStackParamList>();

const sharedScreens = {
  AuditDetail: (AuditDetailScreen as any),
  CreateFinding: (CreateFindingScreen as any),
  FindingDetail: (FindingDetailScreen as any),
  NcrDetail: (NcrDetailScreen as any),
  DocumentDetail: (DocumentDetailScreen as any),
  AssetDetail: (AssetDetailScreen as any),
  Scan: (ScanScreen as any),
  SignatureCapture: (SignatureCaptureScreen as any),
  Meeting: (MeetingScreen as any),
} as const;

const DashboardStackNavigator: React.FC = () => (
  <DashStack.Navigator>
    <DashStack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
    <DashStack.Screen name="AuditDetail" component={AuditDetailScreen} options={{ title: 'Audit Detail' }} />
    <DashStack.Screen name="CreateFinding" component={CreateFindingScreen} options={{ title: 'New Finding' }} />
    <DashStack.Screen name="FindingDetail" component={FindingDetailScreen} options={{ title: 'Finding' }} />
    <DashStack.Screen name="NcrDetail" component={NcrDetailScreen} options={{ title: 'NCR' }} />
    <DashStack.Screen name="DocumentDetail" component={DocumentDetailScreen} options={{ title: 'Document' }} />
    <DashStack.Screen name="AssetDetail" component={AssetDetailScreen} options={{ title: 'Asset' }} />
    <DashStack.Screen name="Scan" component={ScanScreen} options={{ title: 'Scan Barcode' }} />
    <DashStack.Screen name="SignatureCapture" component={SignatureCaptureScreen} options={{ title: 'Signature' }} />
    <DashStack.Screen name="Meeting" component={MeetingScreen} options={{ title: 'Meeting' }} />
    <DashStack.Screen name="Signatures" component={SignatureListScreen} options={{ title: 'Signatures' }} />
  </DashStack.Navigator>
);

const AuditStackNavigator: React.FC = () => (
  <AuditStack.Navigator>
    <AuditStack.Screen name="AuditList" component={AuditListScreen} options={{ title: 'Audits' }} />
    <AuditStack.Screen name="AuditDetail" component={AuditDetailScreen} options={{ title: 'Audit Detail' }} />
    <AuditStack.Screen name="CreateFinding" component={CreateFindingScreen} options={{ title: 'New Finding' }} />
    <AuditStack.Screen name="FindingDetail" component={FindingDetailScreen} options={{ title: 'Finding' }} />
    <AuditStack.Screen name="NcrDetail" component={NcrDetailScreen} options={{ title: 'NCR' }} />
    <AuditStack.Screen name="DocumentDetail" component={DocumentDetailScreen} options={{ title: 'Document' }} />
    <AuditStack.Screen name="AssetDetail" component={AssetDetailScreen} options={{ title: 'Asset' }} />
    <AuditStack.Screen name="Scan" component={ScanScreen} options={{ title: 'Scan Barcode' }} />
    <AuditStack.Screen name="SignatureCapture" component={SignatureCaptureScreen} options={{ title: 'Signature' }} />
    <AuditStack.Screen name="Meeting" component={MeetingScreen} options={{ title: 'Meeting' }} />
  </AuditStack.Navigator>
);

export const MainNavigator: React.FC = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#2563EB',
      tabBarInactiveTintColor: '#9CA3AF',
      tabBarStyle: { backgroundColor: '#FFF', borderTopColor: '#E5E7EB', paddingBottom: 4, height: 56 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
    }}
  >
    <Tab.Screen
      name="DashboardTab"
      component={DashboardStackNavigator}
      options={{ tabBarLabel: 'Home' }}
    />
    <Tab.Screen
      name="AuditsTab"
      component={AuditStackNavigator}
      options={{ tabBarLabel: 'Audits' }}
    />
    <Tab.Screen
      name="FindingsTab"
      component={FindingListScreen}
      options={{
        headerShown: true, title: 'Findings', tabBarLabel: 'Findings',
      }}
    />
    <Tab.Screen
      name="NCRsTab"
      component={NcrListScreen}
      options={{
        headerShown: true, title: 'NCRs', tabBarLabel: 'NCRs',
      }}
    />
    <Tab.Screen
      name="DocumentsTab"
      component={DocumentListScreen}
      options={{
        headerShown: true, title: 'Documents', tabBarLabel: 'Docs',
      }}
    />
    <Tab.Screen
      name="ProfileTab"
      component={ProfileScreen}
      options={{
        headerShown: true, title: 'Profile', tabBarLabel: 'Profile',
      }}
    />
  </Tab.Navigator>
);
