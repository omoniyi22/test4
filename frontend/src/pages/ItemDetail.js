import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Heading, Text } from '@chakra-ui/react';

function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    fetch(`http://localhost:3001/api/items/${id}`, { signal })
      .then(res => {
        if (!res.ok) throw new Error('Item not found');
        return res.json();
      })
      .then(setItem)
      .catch(err => {
        if (err.name !== 'AbortError') setError(err.message);
      });

    return () => controller.abort();
  }, [id]);

  if (error) return <Text color="red.500" fontWeight="medium">{error}</Text>;
  if (!item) return <Text color="gray.500">Loading...</Text>;

  return (
    <Box p={4} bg="white" rounded="md" shadow="md">
      <Heading as="h2" size="lg" mb={4}>{item.name}</Heading>
      <Text mb={2}><Text as="span" fontWeight="semibold">Category:</Text> {item.category}</Text>
      <Text><Text as="span" fontWeight="semibold">Price:</Text> ${item.price}</Text>
    </Box>
  );
}

export default ItemDetail;
