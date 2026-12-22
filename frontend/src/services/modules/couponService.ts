import type {
  CouponApi,
  CouponListResponseApi,
  CouponOptimiseRequestApi,
  CouponOptimiseResponseApi,
  CouponRedeemRequestApi,
  CouponRedemptionApi,
  CouponRedemptionListResponseApi,
  CouponValidateRequestApi,
  CouponValidationResultApi,
} from '../../types/couponApi'
import { apiClient } from '../api'

export async function getCouponsApi(
  includeInactive = false,
  signal?: AbortSignal,
): Promise<CouponListResponseApi> {
  const { data } = await apiClient.get<CouponListResponseApi>(
    '/api/v1/coupons',
    {
      params: { include_inactive: includeInactive },
      signal,
    },
  )
  return data
}

export async function getCouponByIdApi(
  couponId: string,
  signal?: AbortSignal,
): Promise<CouponApi> {
  const { data } = await apiClient.get<CouponApi>(
    `/api/v1/coupons/${encodeURIComponent(couponId)}`,
    { signal },
  )
  return data
}

export async function validateCouponApi(
  payload: CouponValidateRequestApi,
  signal?: AbortSignal,
): Promise<CouponValidationResultApi> {
  const { data } = await apiClient.post<CouponValidationResultApi>(
    '/api/v1/coupons/validate',
    payload,
    { signal },
  )
  return data
}

export async function optimiseCouponsApi(
  payload: CouponOptimiseRequestApi,
  signal?: AbortSignal,
): Promise<CouponOptimiseResponseApi> {
  const { data } = await apiClient.post<CouponOptimiseResponseApi>(
    '/api/v1/coupons/optimise',
    payload,
    { signal },
  )
  return data
}

export async function redeemCouponApi(
  payload: CouponRedeemRequestApi,
): Promise<CouponRedemptionApi> {
  const { data } = await apiClient.post<CouponRedemptionApi>(
    '/api/v1/coupons/redeem',
    payload,
  )
  return data
}

export async function getMyRedemptionsApi(
  signal?: AbortSignal,
): Promise<CouponRedemptionListResponseApi> {
  const { data } = await apiClient.get<CouponRedemptionListResponseApi>(
    '/api/v1/coupons/redemptions/me',
    { signal },
  )
  return data
}
