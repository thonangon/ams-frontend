import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const routes = [
  {
    path: "/",
    redirect: { name: "login" },
  },
  {
    path: "/login",
    name: "login",
    component: () => import("../views/auth/LoginView.vue"),
    meta: { public: true, guestOnly: true, titleKey: "login" },
  },
  {
    path: "/dashboard",
    name: "dashboard",
    component: () => import("@/views/DashboardView.vue"),
    meta: {
      requiresAuth: true,
      requiresPermission: "view dashboard",
      titleKey: "dashboard",
    },
  },

  
  {
    path: "/assets",
    name: "AssetList",
    component: () => import("@/views/assets/AssetListView.vue"),
    meta: {
      requiresAuth: true,
      requiresPermission: "view assets ",
      titleKey: "assets",
    },
  },


  {
    path: "/assets",
    name: "AssetCategories",
    component: () => import("@/views/assets/AssetCategoriesView.vue"),
    meta: { requiresAuth: true, requiresPermission: "view categories", titleKey: "categories" },
  },
  {
    path: "/assets",
    children: [
      {
        path: "add-assets",
        name: "add-assets",
        component: () => import("../views/Assets/AddAssetsView.vue"),
        meta: {
          requiresAuth: true,
          requiresPermission: "create assets",
          titleKey: "Add Asset",
        },
      },

      {
  path: ":id",
  name: "asset-detail",
  component: () => import("../views/Assets/AssetDetail.vue"),
  meta: {
    requiresAuth: true,
    requiresPermission: "view assets",
    titleKey: "Asset Detail",
  },
},
{
  path: ":id/edit",
  name: "asset-edit",
  component: () => import("../views/Assets/AssetEdit.vue"),
  meta: {
    requiresAuth: true,
    requiresPermission: "view assets",
    titleKey: "Edit Asset",
  },
},
    ],
  },

  {
    path: '/depreciation',
    name: 'depreciation',
    component: () => import('@/views/depreciation/DepreciationListView.vue'),
    meta: {
      requiresAuth: true,
      requiresPermission: 'view asset history',
      titleKey: 'depreciation',
    },
  },
  {
    path: '/warranty',
    name: 'warranty',
    component: () => import('@/views/warranty/WarrantyListView.vue'),
    meta: {
      requiresAuth: true,
      requiresPermission: 'view asset history',
      titleKey: 'warranty',
    },
  },

{
  path: "/usermanagement",
  name: "DepartmentList",
  component: () => import("@/views/user-management/DepartmentListView.vue"),
  meta: {
    requiresAuth: true,
    requiresPermission: "view departments",
    titleKey: "departments",
  },
},

{
  path: "/usermanagement",
  name: "EmployeeList",
  component: () => import("@/views/user-management/EmployeeListView.vue"),
  meta: {
    requiresAuth: true,
    requiresPermission: "view employees",
    titleKey: "employees",
  },
},

  {
    path:"/report-assets",
    name: "report-assets",
    component: () => import("../views/Reports/ReportAssestView.vue"),
    meta: {
      requiresAuth: true,
      requiresPermission: "view reports",
      titleKey: "report-assets",
    },
  },
  {
    path: '/user-permissions',
    name: 'user-permissions',
    component: () => import('@/views/UserPermissionsView.vue'),
    meta: {
      requiresAuth: true,
      requiresPermission: 'manage permissions',
      titleKey: 'user-permissions',
    },
  },
  {
    path: "/profile",
    name: "profile",
    component: () => import("@/views/ProfileView.vue"),
    meta: { requiresAuth: true, titleKey: "profile" },
  },
  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: () => import("@/views/NotFoundView.vue"),
    meta: {requiresAuth: true, titleKey: "notFound" },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved;
    return to.path === from.path ? false : { top: 0 }; // filter/page changes keep scroll position
  },
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.matched.some((r) => r.meta.requiresAuth) && !auth.isAuthenticated) {
    return { name: "login" };
  }
  if (
    to.meta.requiresPermission &&
    !auth.hasPermission(to.meta.requiresPermission)
  ) {
    return { name: "profile" };
  }
  if (to.meta.guestOnly && auth.isAuthenticated) return { name: "dashboard" };
});

export default router;
