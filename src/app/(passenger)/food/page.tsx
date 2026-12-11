"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, ShoppingCart, Trash2, Utensils } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface MenuItem {
  id: number;
  restaurantId: number;
  name: string;
  description: string | null;
  priceInr: number;
  isVeg: boolean;
}

interface Restaurant {
  id: number;
  name: string;
  cuisine: string;
  rating: number;
  menuItems: MenuItem[];
}

interface CartItem {
  menuItemId: number;
  restaurantId: number;
  name: string;
  priceInr: number;
  quantity: number;
}

export default function FoodOrderingPage() {
  const queryClient = useQueryClient();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [coachNumber, setCoachNumber] = useState("E1");
  const [seatNumber, setSeatNumber] = useState("1A");

  const { data: restData } = useQuery({
    queryKey: ["restaurants"],
    queryFn: () => apiFetch<{ restaurants: Restaurant[] }>("/food/restaurants"),
  });

  const { data: ordersData } = useQuery({
    queryKey: ["food-orders"],
    queryFn: () =>
      apiFetch<{
        orders: Array<{
          id: number;
          totalInr: number;
          coachNumber: string;
          seatNumber: string;
          status: string;
        }>;
      }>("/food/orders"),
  });

  const { data: bookingsData } = useQuery({
    queryKey: ["my-bookings"],
    queryFn: () => apiFetch<{ bookings: Array<{ id: number; status: string }> }>("/bookings"),
  });

  const activeBookingId =
    bookingsData?.bookings.find((b) => b.status === "confirmed")?.id ?? 1;

  const orderMutation = useMutation({
    mutationFn: () =>
      apiFetch("/food/orders", {
        method: "POST",
        body: JSON.stringify({
          bookingId: activeBookingId,
          restaurantId: cart[0]!.restaurantId,
          coachNumber,
          seatNumber,
          items: cart.map((c) => ({
            menuItemId: c.menuItemId,
            name: c.name,
            quantity: c.quantity,
            priceInr: c.priceInr,
          })),
        }),
      }),
    onSuccess: () => {
      setCart([]);
      queryClient.invalidateQueries({ queryKey: ["food-orders"] });
    },
  });

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === item.id);
      if (existing) {
        return prev.map((c) =>
          c.menuItemId === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [
        ...prev,
        {
          menuItemId: item.id,
          restaurantId: item.restaurantId,
          name: item.name,
          priceInr: item.priceInr,
          quantity: 1,
        },
      ];
    });
  };

  const total = cart.reduce((sum, item) => sum + item.priceInr * item.quantity, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Food Ordering</h1>
        <p className="text-sm text-slate-600">
          Order fresh meals from station &amp; onboard kitchens delivered to your seat.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Restaurants & Menus */}
        <div className="space-y-6 lg:col-span-2">
          {restData?.restaurants.map((rest) => (
            <div
              key={rest.id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Utensils className="h-5 w-5 text-[#2563EB]" />
                  <div>
                    <h2 className="font-semibold text-slate-900">{rest.name}</h2>
                    <p className="text-xs text-slate-500">
                      {rest.cuisine} Â· â˜… {rest.rating}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {rest.menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 p-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{item.name}</p>
                      {item.description && (
                        <p className="text-xs text-slate-500">{item.description}</p>
                      )}
                      <p className="mt-1 text-xs font-semibold text-slate-800">â‚¹{item.priceInr}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(item)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Cart & Seat Delivery */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-[#2563EB]" />
              <h2 className="font-semibold text-slate-900">Your Cart ({cart.length})</h2>
            </div>

            {cart.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Add items from the menu.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {cart.map((c) => (
                  <div key={c.menuItemId} className="flex items-center justify-between text-sm">
                    <span>
                      {c.name} Ã— {c.quantity}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">â‚¹{c.priceInr * c.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setCart((prev) => prev.filter((x) => x.menuItemId !== c.menuItemId))
                        }
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                  <div>
                    <label className="block text-xs text-slate-500">Coach</label>
                    <input
                      value={coachNumber}
                      onChange={(e) => setCoachNumber(e.target.value)}
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500">Seat</label>
                    <input
                      value={seatNumber}
                      onChange={(e) => setSeatNumber(e.target.value)}
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-between border-t border-slate-100 pt-3 font-semibold">
                  <span>Total</span>
                  <span>â‚¹{total}</span>
                </div>

                <button
                  type="button"
                  onClick={() => orderMutation.mutate()}
                  disabled={orderMutation.isPending}
                  className="w-full rounded-xl bg-[#2563EB] py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  {orderMutation.isPending ? "Placing Order..." : "Place Order"}
                </button>
              </div>
            )}
          </div>

          {/* Active Orders */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-slate-900">Order Status</h2>
            {!ordersData?.orders.length ? (
              <p className="mt-2 text-sm text-slate-500">No recent orders.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm">
                {ordersData.orders.map((o) => (
                  <li key={o.id} className="flex justify-between rounded-xl bg-slate-50 p-3">
                    <span>
                      Coach {o.coachNumber}, Seat {o.seatNumber} Â· â‚¹{o.totalInr}
                    </span>
                    <span className="capitalize font-medium text-[#2563EB]">{o.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
