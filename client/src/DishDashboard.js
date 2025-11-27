
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import './DishDashboard.css';

import jeeraRice from './dishimages/jeera-rice.jpg';
import paneerTikka from './dishimages/paneer-tikka.jpg';
import rabdi from './dishimages/rabdi.jpg';
import chickenBiryani from './dishimages/chicken-biryani.jpg';
import alfredoPasta from './dishimages/alfredo-pasta.jpg';

const API_URL = 'http://localhost:5000';
const socket = io(API_URL);

const imageMap = {
  'Jeera Rice': jeeraRice,
  'Paneer Tikka': paneerTikka,
  'Rabdi': rabdi,
  'Chicken Biryani': chickenBiryani,
  'Alfredo Pasta': alfredoPasta,
};

const DishDashboard = () => {
  const [dishes, setDishes] = useState([]);
  const [expanded, setExpanded] = useState(new Set());

  useEffect(() => {
    fetchDishes();

    socket.on('dishUpdated', (updatedDish) => {
      setDishes((prevDishes) =>
        prevDishes.map((dish) =>
          dish._id === updatedDish._id ? updatedDish : dish
        )
      );
    });

    return () => {
      socket.off('dishUpdated');
    };
  }, []);

  const fetchDishes = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/dishes`);
      setDishes(response.data);
    } catch (error) {
      console.error('Error fetching dishes:', error);
    }
  };

  const togglePublish = async (id) => {
    try {
      await axios.put(`${API_URL}/api/dishes/${id}/toggle`);
    } catch (error) {
      console.error('Error toggling dish status:', error);
    }
  };

  const toggleExpand = (id) => {
    setExpanded((prevExpanded) => {
      const newExpanded = new Set(prevExpanded);
      if (newExpanded.has(id)) {
        newExpanded.delete(id);
      } else {
        newExpanded.add(id);
      }
      return newExpanded;
    });
  };

  return (
    <div className="dish-dashboard">
      {dishes.map((dish) => (
        <div key={dish._id} className="dish-card">
          <img src={imageMap[dish.dishName]} alt={dish.dishName} className="dish-image" />
          <div className="dish-info">
            <div className="dish-header">
              <h3>{dish.dishName}</h3>
              <p className="dish-price">${dish.price?.toFixed(2)}</p>
            </div>
            <p>Status: {dish.isPublished ? 'Published' : 'Unpublished'}</p>
            {expanded.has(dish._id) && (
              <p className="dish-description">{dish.description}</p>
            )}
            <div className="dish-actions">
              <button onClick={() => togglePublish(dish._id)} className="toggle-button">
                Toggle Status
              </button>
              <button onClick={() => toggleExpand(dish._id)} className="details-button">
                {expanded.has(dish._id) ? 'Show Less' : 'Show More'}
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DishDashboard;
