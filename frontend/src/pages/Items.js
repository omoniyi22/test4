import React, { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Box, Input, Flex, Button, Text } from '@chakra-ui/react';

function Items() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 50;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");

  const parentRef = useRef(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`http://localhost:3001/api/items?page=${page}&limit=${limit}`);
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      setItems([]);
      setTotal(0);
      setError(err.message || "Failed to fetch items");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { loadItems(); }, [loadItems]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return items.filter(
      item => item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
    );
  }, [query, items]);

  const rowVirtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,
    overscan: 5,
  });

  return (
    <Box>
      <Text fontSize="2xl" fontWeight="bold" mb={4}>Items</Text>

      <Input
        placeholder="Search this page…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        mb={4}
      />

      {error && <Text color="red.500" mb={2}>{error}</Text>}
      {loading && <Text color="gray.500">Loading…</Text>}
      {!loading && filtered.length === 0 && <Text color="gray.500" mb={2}>No matching items on this page.</Text>}

      <Box ref={parentRef} height="400px" overflow="auto" border="1px" borderColor="gray.300" mb={4}>
        <Box style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: "relative" }}>
          {rowVirtualizer.getVirtualItems().map(row => {
            const item = filtered[row.index];
            if (!item) return null;
            return (
              <Flex
                key={row.key}
                position="absolute"
                top={0}
                left={0}
                width="100%"
                p={2}
                borderBottom="1px"
                borderColor="gray.200"
                justify="space-between"
                align="center"
                style={{ height: row.size, transform: `translateY(${row.start}px)` }}
              >
                <Link to={`/items/${item.id}`}>
                  <Text color="blue.600" _hover={{ textDecoration: 'underline' }}>{item.name}</Text>
                </Link>
                <Text fontSize="sm" color="gray.500">{item.category}</Text>
              </Flex>
            );
          })}
        </Box>
      </Box>

      <Flex justify="center" align="center" gap={4}>
        <Button onClick={() => setPage(p => Math.max(1, p - 1))} isDisabled={page === 1 || loading}>
          Prev
        </Button>
        <Text fontWeight="semibold">Page {page} / {Math.max(1, Math.ceil(total / limit))}</Text>
        <Button onClick={() => setPage(p => Math.min(p + 1, Math.ceil(total / limit)))} isDisabled={page === Math.ceil(total / limit) || loading}>
          Next
        </Button>
      </Flex>
    </Box>
  );
}

export default Items;
