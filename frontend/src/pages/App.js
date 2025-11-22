import React from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import { Box, Flex, Link as ChakraLink } from '@chakra-ui/react';
import Items from './Items';
import ItemDetail from './ItemDetail';
import { DataProvider } from '../state/DataContext';

function App() {
  return (
    <DataProvider>
      <Flex as="nav" bg="white" borderBottom="1px" borderColor="gray.200" px={6} py={4}>
        <ChakraLink
          as={NavLink}
          to="/"
          color="blue.600"
          fontWeight="semibold"
          _hover={{ textDecoration: 'underline' }}
        >
          Items
        </ChakraLink>
      </Flex>

      <Box p={6}>
        <Routes>
          <Route path="/" element={<Items />} />
          <Route path="/items/:id" element={<ItemDetail />} />
        </Routes>
      </Box>
    </DataProvider>
  );
}

export default App;
