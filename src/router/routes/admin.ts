import type { RouteMeta, RouteRecordRaw } from 'vue-router'
import { OG_IMAGE, SITE } from '../meta'

// Panel de administración (/admin) y página de "sin permiso".
export const adminRoutes: RouteRecordRaw[] = [
  {
    path: '/admin',
    component: () => import('@/components/admin/AdminLayout.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      {
        path: 'cursos',
        name: 'admin-courses',
        component: () => import('@/views/admin/AdminCoursesView/index.vue'),
        meta: { title: 'Cursos | Lett’s by Scarlett Córdova', description: 'Crea y publica los cursos de la academia.' },
      },
      {
        path: '',
        redirect: { name: 'admin-users' },
      },
      {
        path: 'usuarios',
        name: 'admin-users',
        component: () => import('@/views/admin/AdminUsersView/index.vue'),
        meta: {
          title: 'Admin - Usuarios | Lett’s',
          description: 'Gestión de usuarios de la academia.',
          canonical: `${SITE}/admin/usuarios`,
          ogTitle: 'Admin - Usuarios | Lett’s',
          ogDescription: 'Gestión de usuarios de la academia.',
          ogUrl: `${SITE}/admin/usuarios`,
          ogImage: OG_IMAGE,
        } satisfies RouteMeta,
      },
      {
        path: 'vips',
        name: 'admin-vips',
        component: () => import('@/views/admin/AdminVipsView/index.vue'),
        meta: {
          title: 'Admin - VIPs | Lett’s',
          description: 'Acceso VIP al reto sin pago.',
          canonical: `${SITE}/admin/vips`,
          ogTitle: 'Admin - VIPs | Lett’s',
          ogDescription: 'Acceso VIP al reto sin pago.',
          ogUrl: `${SITE}/admin/vips`,
          ogImage: OG_IMAGE,
        } satisfies RouteMeta,
      },
      {
        path: 'asesorias',
        name: 'admin-coaching',
        component: () => import('@/views/admin/AdminCoachingView/index.vue'),
        meta: {
          title: 'Admin - Asesorías | Lett’s',
          description: 'Formularios de ingreso de las asesorías online.',
          canonical: `${SITE}/admin/asesorias`,
          ogTitle: 'Admin - Asesorías | Lett’s',
          ogDescription: 'Formularios de ingreso de las asesorías online.',
          ogUrl: `${SITE}/admin/asesorias`,
          ogImage: OG_IMAGE,
        } satisfies RouteMeta,
      },
      {
        path: 'pagos',
        name: 'admin-payments',
        component: () => import('@/views/admin/AdminPaymentsView/index.vue'),
        meta: {
          title: 'Admin - Pagos | Lett’s',
          description: 'Gestión de pagos manuales de la academia.',
          canonical: `${SITE}/admin/pagos`,
          ogTitle: 'Admin - Pagos | Lett’s',
          ogDescription: 'Gestión de pagos manuales de la academia.',
          ogUrl: `${SITE}/admin/pagos`,
          ogImage: OG_IMAGE,
        } satisfies RouteMeta,
      },
    ],
  },
  {
    path: '/no-permiso',
    name: 'no-permission',
    component: () => import('@/views/admin/NoPermissionView.vue'),
    meta: {
      title: 'Sin permiso | Lett’s',
      description: 'No tienes permiso para acceder a esta sección.',
      canonical: `${SITE}/no-permiso`,
      ogTitle: 'Sin permiso | Lett’s',
      ogDescription: 'No tienes permiso para acceder a esta sección.',
      ogUrl: `${SITE}/no-permiso`,
      ogImage: OG_IMAGE,
    } satisfies RouteMeta,
  },
]
