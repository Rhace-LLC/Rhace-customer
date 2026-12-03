import { useState, useEffect, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ArrowRight, CheckCircle } from "lucide-react";

import { ContentHOC } from "@/components/nocontent";
import { DishDetailSheet } from "@/components/sheets/DishDetailSheet";

import {
  addToCart,
  increaseQuantity,
  reduceQuantity,
} from "@/store/orderCart.slice";

import { RootState } from "@/store/store";
import { Button } from "@/components/ui/button";

import { useMenuData } from "./useMenuData";
import { CategoryBar } from "./CategoryBar";

import { useSetupContext } from "@/contexts/SetupContext";
import { formatCurrency } from "@/pages/utils/helpers";

export const RenderMenuCategoryDishes = () => {
  const dispatch = useDispatch();
  const setup = useSetupContext();
  const selectedRestaurant = setup.selectedRestaurant;

  const unpaidOrders = setup.unpaidOrders;
  const orderCart = useSelector((state: RootState) => state.orderCart);

  // Redux store
  const menuStore = useSelector((state: RootState) => state.menuUpdated);
  const { categories, menuItems } = menuStore;

  // UI state
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedDish, setSelectedDish] = useState<any | null>(null);

  // Menu fetching hook
  const {
    loading: fetchAllDishesLoading,
    error: fetchAllDishesError,
    fetchMenuData,
  } = useMenuData();

  // Fetch menu on mount or when restaurant changes
  useEffect(() => {
    if (selectedRestaurant?.restaurantId && menuItems.length === 0)
      fetchMenuData();
  }, [selectedRestaurant?.restaurantId]);

  // Dishes per category, for chip counts (and to hide empty categories).
  const categoryCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    menuItems.forEach((dish) => {
      const id = dish.category?.id;
      if (id != null) counts[id] = (counts[id] ?? 0) + 1;
    });
    return counts;
  }, [menuItems]);

  // When switching category from deep in the list, jump back to the top of
  // the dishes so the new selection is what the guest sees.
  const listTopRef = useRef<HTMLDivElement>(null);
  const handleSelectCategory = (id: number | null) => {
    setSelectedCategory(id);
    const el = listTopRef.current;
    if (el && el.getBoundingClientRect().top < 140) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Filter dishes by selected category
  const filteredDishes = selectedCategory
    ? menuItems.filter((dish) => dish.category.id === selectedCategory)
    : menuItems;

  const getDishQuantity = (dishId: string) => {
    const item = orderCart.data.find(
      (cartItem) => cartItem.dishData.id === dishId
    );
    return item ? item.quantity : 0;
  };

  const isInCart = (dishId: string) =>
    orderCart.data.some(
      (cartItem) => cartItem.dishData.id === dishId && cartItem.added
    );

  const isInOrder = (menuItemId: string) => {
    let item = unpaidOrders[0];

    if (!item) {
      return false;
    }

    return item.items.some((item) => item.menu_item_id === menuItemId);
  };

  const handleAddToCart = (dish: any) => {
    dispatch(addToCart(dish));
  };
  const handleIncrease = (dish: any) => dispatch(increaseQuantity(dish));
  const handleDecrease = (dish: any) => dispatch(reduceQuantity(dish));

  return (
    <div className="px-4 pt-5">
      {/* Category filter: one sticky, scrollable row + "browse all" sheet */}
      {categories.length > 0 && (
        <CategoryBar
          categories={categories}
          counts={categoryCounts}
          totalCount={menuItems.length}
          selected={selectedCategory}
          onSelect={handleSelectCategory}
        />
      )}

      <div ref={listTopRef} className="scroll-mt-[140px]" />

      <ContentHOC
        loading={fetchAllDishesLoading}
        error={!!fetchAllDishesError}
        noContent={filteredDishes.length === 0}
        loadingText="Fetching Dishes. Please Wait."
        noContentMessage="No dishes found for this category."
        noContentBtnText="Reload Dishes"
        noContentAction={fetchMenuData}
        errMessage={fetchAllDishesError || "Failed to load dishes."}
        actionFn={fetchMenuData}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredDishes.map((dish) => (
            <div
              key={dish.id}
              className="relative min-h-84 cursor-pointer rounded bg-white p-4 transition-shadow hover:shadow-md"
            >
              <div className="absolute top-0 left-0 z-1 w-full">
                <img
                  src={dish.image_url || undefined}
                  alt={dish.name}
                  className="absolute z-1 mb-3 h-84 w-full rounded-3xl object-cover"
                />
                <div className="absolute z-2 mb-3 h-84 w-full rounded-3xl bg-gradient-to-b from-transparent via-black/50 to-black" />
              </div>
              <div className="absolute bottom-0 left-0 z-2 w-full p-4">
                <h4 className="!my-2 truncate text-3xl font-bold tracking-tighter text-white">
                  {dish.name}
                </h4>

                <p className="!mb-4 line-clamp-2 text-sm text-white">
                  {dish.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xl font-semibold tracking-tight text-white">
                    {formatCurrency(dish.price)}
                  </span>
                  <div className="flex items-center gap-1">
                    {dish.available ? (
                      <>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm text-green-500">
                          Available
                        </span>
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-400">
                          Unavailable
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  {/* Quantity Control */}
                  <div className="flex items-center gap-2">
                    <Button
                      disabled={isInOrder(dish.id)}
                      onClick={() => handleDecrease(dish)}
                      variant="outline"
                      className="h-9 w-8 cursor-pointer rounded-full border border-white/80 bg-transparent text-white transition hover:bg-white/10 active:scale-95"
                    >
                      –
                    </Button>
                    <span className="text-sm font-medium text-white select-none">
                      {getDishQuantity(dish.id)}
                    </span>
                    <Button
                      disabled={isInOrder(dish.id)}
                      onClick={() => handleIncrease(dish)}
                      variant="outline"
                      className="h-9 w-8 cursor-pointer rounded-full border border-white/80 bg-transparent text-white transition hover:bg-white/10 active:scale-95"
                    >
                      +
                    </Button>
                  </div>
                  <Button
                    disabled={isInCart(dish.id) || isInOrder(dish.id)}
                    onClick={() =>
                      !(isInCart(dish.id) || isInOrder(dish.id)) &&
                      handleAddToCart(dish)
                    }
                    className={`flex h-10 w-max cursor-pointer items-center justify-center gap-2 rounded-full transition active:scale-95 ${
                      isInCart(dish.id) || isInOrder(dish.id)
                        ? "cursor-not-allowed bg-gray-200 text-gray-700"
                        : "bg-white text-black hover:bg-gray-100"
                    }`}
                  >
                    {isInCart(dish.id) || isInOrder(dish.id)
                      ? "Added"
                      : "Add To Order"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ContentHOC>

      {/* Dish detail sheet */}
      <DishDetailSheet
        dish={selectedDish}
        isOpen={!!selectedDish}
        onClose={() => setSelectedDish(null)}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
};
